// Bridge for the update dialog: window.nordpdfOppdatering (see frontend platform/desktopUpdater.ts).
const { contextBridge, ipcRenderer } = require("electron");

const info = ipcRenderer.sendSync("oppdatering:info");

contextBridge.exposeInMainWorld("nordpdfOppdatering", {
  plattform: info.plattform,
  kanInstallere: info.kanInstallere,
  lastNed: () => ipcRenderer.invoke("oppdatering:last-ned").catch(() => false),
  installerOgStartPaNytt: () => ipcRenderer.invoke("oppdatering:installer"),
  paFremdrift: (cb) => {
    const lytter = (_e, p) => cb(p);
    ipcRenderer.on("oppdatering:fremdrift", lytter);
    return () => ipcRenderer.removeListener("oppdatering:fremdrift", lytter);
  },
});

// PDFs opened from the file manager (ViddePDF as the default PDF app); see frontend DesktopFileOpener.
contextBridge.exposeInMainWorld("nordpdfFiler", {
  hentVentende: () => ipcRenderer.invoke("filer:ventende"),
  paFiler: (cb) => {
    const lytter = (_e, filer) => cb(filer);
    ipcRenderer.on("filer:apne", lytter);
    return () => ipcRenderer.removeListener("filer:apne", lytter);
  },
});
