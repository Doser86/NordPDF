// NordPDF desktop shell: starts the bundled PDF engine (Java) on a free loopback port and shows it in a window.
// Everything runs locally; the only outbound calls are update checks against GitHub Releases (update dialog + oppdatering.js).
const { app, BrowserWindow, shell, dialog } = require("electron");
const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");
const net = require("net");
const http = require("http");
const { settOppOppdatering } = require("./oppdatering");

app.setName("NordPDF");
app.commandLine.appendSwitch("disable-component-update");
if (!app.requestSingleInstanceLock()) {
  app.quit();
}

const RES = process.resourcesPath;
const JAVA = path.join(RES, "jre", "bin", process.platform === "win32" ? "java.exe" : "java");
const JAR = path.join(RES, "NordPDF.jar");
const IKON = path.join(__dirname, "ikon.png");
let motor = null;
let vindu = null;
let splash = null;
let port = 0;
let avslutter = false;

// The window's storage (settings, measurement groups, file library) is keyed by origin, port included,
// so a fixed port is what keeps it across restarts. A random port is only the fallback when it is taken.
const FAST_PORT = 47913;

const provPort = (p) =>
  new Promise((ok, nei) => {
    const s = net.createServer();
    s.unref();
    s.on("error", nei);
    s.listen(p, "127.0.0.1", () => {
      const valgt = s.address().port;
      s.close(() => ok(valgt));
    });
  });

const ledigPort = () => provPort(FAST_PORT).catch(() => provPort(0));

const svarer = (p) =>
  new Promise((ok) => {
    const r = http.get({ host: "127.0.0.1", port: p, path: "/", timeout: 1500 }, (res) => {
      res.resume();
      ok(res.statusCode < 500);
    });
    r.on("error", () => ok(false));
    r.on("timeout", () => {
      r.destroy();
      ok(false);
    });
  });

function dataMappe() {
  const data = path.join(app.getPath("userData"), "data");
  fs.mkdirSync(data, { recursive: true });
  return data;
}

async function startMotor() {
  const data = dataMappe();
  port = await ledigPort();
  const logg = fs.openSync(path.join(data, "nordpdf.log"), "a");
  motor = spawn(JAVA, ["-Xmx1536m", "-jar", JAR, `--server.port=${port}`, "--server.address=127.0.0.1"], {
    cwd: data,
    stdio: ["ignore", logg, logg],
    windowsHide: true,
  });
  motor.on("exit", (kode) => {
    motor = null;
    if (!avslutter) {
      dialog.showErrorBox("NordPDF", `PDF-motoren stoppet (kode ${kode}). Se ${path.join(data, "nordpdf.log")}`);
      app.quit();
    }
  });
  for (let i = 0; i < 240; i++) {
    if (await svarer(port)) return true;
    if (!motor) return false;
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

/** Stops the engine and resolves once it has exited (at most ~5 s), so an installer never meets locked files. */
function stoppMotor() {
  avslutter = true;
  const m = motor;
  if (!m) return Promise.resolve();
  return new Promise((ferdig) => {
    m.once("exit", () => ferdig());
    try {
      m.kill("SIGTERM");
    } catch {
      ferdig();
    }
    setTimeout(() => {
      try {
        m.kill("SIGKILL");
      } catch {}
      ferdig();
    }, 5000);
  });
}

app.whenReady().then(async () => {
  settOppOppdatering(() => vindu, stoppMotor);
  splash = new BrowserWindow({ width: 420, height: 320, frame: false, resizable: false, show: true, backgroundColor: "#161925", icon: IKON });
  splash.loadFile(path.join(__dirname, "splash.html"));
  const ok = await startMotor();
  if (!ok) {
    if (!avslutter) dialog.showErrorBox("NordPDF", `PDF-motoren startet ikke. Se loggen i ${path.join(dataMappe(), "nordpdf.log")}`);
    await stoppMotor();
    app.quit();
    return;
  }
  vindu = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    show: false,
    title: "NordPDF",
    backgroundColor: "#f8fafc",
    autoHideMenuBar: true,
    icon: IKON,
    webPreferences: { contextIsolation: true, sandbox: true, preload: path.join(__dirname, "preload.js") },
  });
  vindu.removeMenu();
  const egen = (u) => {
    try {
      const x = new URL(u);
      return x.hostname === "127.0.0.1" && Number(x.port) === port;
    } catch {
      return false;
    }
  };
  vindu.webContents.setWindowOpenHandler(({ url }) => {
    if (egen(url)) return { action: "allow" };
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  vindu.webContents.on("will-navigate", (e, url) => {
    if (!egen(url)) {
      e.preventDefault();
      if (/^https?:/.test(url)) shell.openExternal(url);
    }
  });
  vindu.once("ready-to-show", () => {
    vindu.show();
    if (splash) {
      splash.destroy();
      splash = null;
    }
  });
  vindu.on("closed", () => {
    vindu = null;
  });
  await vindu.loadURL(`http://127.0.0.1:${port}/`);
});

app.on("second-instance", () => {
  if (vindu) {
    if (vindu.isMinimized()) vindu.restore();
    vindu.focus();
  }
});
app.on("window-all-closed", async () => {
  await stoppMotor();
  app.quit();
});
app.on("before-quit", () => {
  stoppMotor();
});
