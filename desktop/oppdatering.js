// Update notice: on start, asks GitHub Releases (Doser86/NordPDF) whether a newer version exists and shows what is new.
// Windows and Linux (.deb) download and install on "Oppdater nå". macOS only opens the download page, because
// Squirrel.Mac refuses to install updates into an unsigned app.
const { app, dialog, shell } = require("electron");
const { autoUpdater } = require("electron-updater");

const NEDLASTINGER = "https://github.com/Doser86/NordPDF/releases/latest";

const norsk = () => /^(nb|nn|no)/i.test(app.getLocale());
const tekst = (nb, en) => (norsk() ? nb : en);

function rensNotater(notater) {
  const raa = Array.isArray(notater) ? notater.map((n) => n.note || "").join("\n\n") : notater || "";
  return raa
    .replace(/<\/(p|li|h\d)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li>/gi, "• ")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Runs one silent update check. Network or feed errors are swallowed: NordPDF must start the same offline.
 * stoppMotor must resolve only after the Java engine has exited, so the installer never meets locked files.
 */
function sjekkOppdatering(vindu, stoppMotor) {
  if (!app.isPackaged) return;
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = false;
  autoUpdater.logger = null;

  autoUpdater.once("update-available", async (info) => {
    const nytt = rensNotater(info.releaseNotes) || tekst("Se nedlastingssiden for detaljer.", "See the download page for details.");
    const kanInstallere = process.platform !== "darwin";
    const { response } = await dialog.showMessageBox(vindu, {
      type: "info",
      title: "NordPDF",
      message: tekst(`NordPDF ${info.version} er klar`, `NordPDF ${info.version} is available`),
      detail: `${tekst("Hva er nytt:", "What's new:")}\n\n${nytt}`,
      buttons: kanInstallere
        ? [tekst("Oppdater nå", "Update now"), tekst("Senere", "Later")]
        : [tekst("Last ned", "Download"), tekst("Senere", "Later")],
      defaultId: 0,
      cancelId: 1,
      noLink: true,
    });
    if (response !== 0) return;
    if (!kanInstallere) {
      shell.openExternal(NEDLASTINGER);
      return;
    }
    vindu.setProgressBar(2);
    autoUpdater.once("update-downloaded", async () => {
      vindu.setProgressBar(-1);
      await stoppMotor();
      autoUpdater.quitAndInstall(false, true);
    });
    autoUpdater.downloadUpdate().catch((feil) => {
      vindu.setProgressBar(-1);
      dialog.showMessageBox(vindu, {
        type: "warning",
        title: "NordPDF",
        message: tekst("Oppdateringen kunne ikke lastes ned.", "The update could not be downloaded."),
        detail: `${String(feil && feil.message ? feil.message : feil)}\n\n${tekst("Du kan laste den ned selv:", "You can download it yourself:")} ${NEDLASTINGER}`,
      });
    });
  });

  autoUpdater.on("error", () => {});
  autoUpdater.checkForUpdates().catch(() => {});
}

module.exports = { sjekkOppdatering };
