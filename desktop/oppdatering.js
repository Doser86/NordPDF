// Updates: the app's own update dialog (frontend UpdateStartupPopup) finds new versions on GitHub Releases
// (Doser86/ViddePDF) and shows what is new. This file lets that dialog download and install through
// electron-updater. Windows and Linux (.deb) install in place; macOS only gets the download page, because
// Squirrel.Mac refuses to install updates into an unsigned app.
const { app, ipcMain } = require("electron");
const { autoUpdater } = require("electron-updater");

const KAN_INSTALLERE = process.platform !== "darwin";

/**
 * Registers the IPC handlers used by preload.js. Errors are returned as false, never thrown:
 * the dialog then offers the download page instead.
 * stoppMotor must resolve only after the Java engine has exited, so the installer never meets locked files.
 */
function settOppOppdatering(hentVindu, stoppMotor) {
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = false;
  autoUpdater.logger = null;
  autoUpdater.on("error", () => {});

  let klar = false;

  ipcMain.on("oppdatering:info", (e) => {
    e.returnValue = { plattform: process.platform, kanInstallere: KAN_INSTALLERE && app.isPackaged };
  });

  ipcMain.handle("oppdatering:last-ned", async (e) => {
    if (!KAN_INSTALLERE || !app.isPackaged) return false;
    if (klar) return true;
    const vindu = hentVindu();
    const fremdrift = (p) => {
      if (!e.sender.isDestroyed()) {
        e.sender.send("oppdatering:fremdrift", { prosent: p.percent, lastet: p.transferred, totalt: p.total || null });
      }
      if (vindu && !vindu.isDestroyed()) vindu.setProgressBar(p.percent / 100);
    };
    autoUpdater.on("download-progress", fremdrift);
    try {
      const sjekk = await autoUpdater.checkForUpdates();
      if (!sjekk || !sjekk.isUpdateAvailable) return false;
      await autoUpdater.downloadUpdate();
      klar = true;
      return true;
    } catch {
      return false;
    } finally {
      autoUpdater.removeListener("download-progress", fremdrift);
      if (vindu && !vindu.isDestroyed()) vindu.setProgressBar(-1);
    }
  });

  ipcMain.handle("oppdatering:installer", async () => {
    if (!klar) return;
    await stoppMotor();
    autoUpdater.quitAndInstall(false, true);
  });
}

module.exports = { settOppOppdatering };
