import { useEffect, useRef, useState } from "react";
import { useAppConfig } from "@editor/contexts/AppConfigContext";
import { useFrontendVersionInfo } from "@editor/hooks/useFrontendVersionInfo";
import { useIsMobile } from "@editor/hooks/useIsMobile";
import {
  updateService,
  type UpdateSummary,
} from "@editor/services/updateService";
import { isUpdatePopupAllowed } from "@editor/components/shared/updatePopupGate";
import UpdateModal, {
  type DesktopInstallProgress,
  type DesktopInstallState,
} from "@editor/components/shared/UpdateModal";
import {
  getDesktopUpdater,
  INSTALLER_SUFFIXES,
} from "@editor/platform/desktopUpdater";

/**
 * How long to wait after mount before checking for an update. Matches the
 * desktop popup delay (15s) so the first-launch experience feels the same
 * in both environments and the check doesn't race with initial app config
 * load / auth handshake on slow networks.
 */
const STARTUP_DELAY_MS = 15_000;

/**
 * localStorage key used by the "Remind me later" button on the UpdateModal.
 * Shared with the desktop popup so snoozing in either context suppresses
 * both popups for the same 24h window.
 */
const SNOOZE_KEY = "nordpdf-updater:snoozedUntil";
const SNOOZE_DURATION_MS = 24 * 60 * 60 * 1000;

/**
 * Web/server-side auto-popup that shows the UpdateModal on startup when a
 * newer NordPDF version is available.
 */
export function UpdateStartupPopup() {
  const { config } = useAppConfig();
  const isMobile = useIsMobile();
  const { appVersion } = useFrontendVersionInfo(config?.appVersion);

  // The version to compare against the latest. Prefer the frontend version
  // (which is always known) so we don't wait for the backend handshake in
  // offline / self-hosted-down scenarios.
  const currentVersion = appVersion ?? config?.appVersion ?? null;

  const [updateSummary, setUpdateSummary] = useState<UpdateSummary | null>(
    null,
  );
  const [showModal, setShowModal] = useState(false);
  const hasChecked = useRef(false);
  const [downloadSizeBytes, setDownloadSizeBytes] = useState<number | null>(
    null,
  );
  const [installState, setInstallState] =
    useState<DesktopInstallState>("idle");
  const [installProgress, setInstallProgress] =
    useState<DesktopInstallProgress | null>(null);

  // In the NordPDF desktop window the dialog is always on; the server setting
  // only governs the plain web version.
  const desktopUpdater = getDesktopUpdater();
  const allowed =
    desktopUpdater !== null || isUpdatePopupAllowed(config, isMobile);

  useEffect(() => {
    if (hasChecked.current) return;
    if (!currentVersion) return;
    if (!allowed) return;
    hasChecked.current = true;

    const timer = setTimeout(async () => {
      // Respect the 24h snooze set by the "Remind me later" button.
      const snoozedUntil = localStorage.getItem(SNOOZE_KEY);
      if (snoozedUntil && Date.now() < parseInt(snoozedUntil, 10)) return;

      try {
        const machineInfo = {
          machineType: config?.machineType ?? "unknown",
          activeSecurity: config?.activeSecurity ?? false,
          licenseType: config?.license ?? "NORMAL",
        };
        const summary = await updateService.getUpdateSummary(
          currentVersion,
          machineInfo,
        );
        if (
          summary?.latest_version &&
          updateService.compareVersions(
            summary.latest_version,
            currentVersion,
          ) > 0
        ) {
          if (desktopUpdater) {
            const suffixes = INSTALLER_SUFFIXES[desktopUpdater.plattform] ?? [];
            setDownloadSizeBytes(
              await updateService
                .getInstallerSize(currentVersion, suffixes)
                .catch(() => null),
            );
          }
          setUpdateSummary(summary);
          setShowModal(true);
        }
      } catch (err) {
        // Surface as a console warning — a silent failure here is preferable
        // to a noisy error banner on every offline startup.
        console.warn("[UpdateStartupPopup] startup update check failed:", err);
      }
    }, STARTUP_DELAY_MS);

    return () => clearTimeout(timer);
    // desktopUpdater is read once from window and never changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    allowed,
    currentVersion,
    config?.machineType,
    config?.activeSecurity,
    config?.license,
  ]);

  if (!allowed) return null;
  if (!updateSummary || !currentVersion) return null;

  const machineInfo = {
    machineType: config?.machineType ?? "unknown",
    activeSecurity: config?.activeSecurity ?? false,
    licenseType: config?.license ?? "NORMAL",
  };

  // Windows/Linux desktop: download and install from the dialog. macOS and the
  // browser get only the download-page button.
  const desktopInstall =
    desktopUpdater?.kanInstallere
      ? {
          state: installState,
          progress: installProgress,
          errorMessage: null,
          actions: {
            startInstall: async () => {
              setInstallState("downloading");
              setInstallProgress({ downloaded: 0, total: null, percent: 0 });
              const stopp = desktopUpdater.paFremdrift((p) =>
                setInstallProgress({
                  downloaded: p.lastet,
                  total: p.totalt,
                  percent: p.prosent,
                }),
              );
              const ok = await desktopUpdater.lastNed();
              stopp();
              setInstallState(ok ? "ready-to-restart" : "error");
              return ok;
            },
            restartApp: async () => {
              setInstallState("installing");
              await desktopUpdater.installerOgStartPaNytt();
            },
          },
        }
      : undefined;

  return (
    <UpdateModal
      opened={showModal}
      onClose={() => setShowModal(false)}
      onRemindLater={() => {
        localStorage.setItem(
          SNOOZE_KEY,
          String(Date.now() + SNOOZE_DURATION_MS),
        );
        setShowModal(false);
      }}
      currentVersion={currentVersion}
      updateSummary={updateSummary}
      machineInfo={machineInfo}
      downloadSizeBytes={downloadSizeBytes}
      desktopInstall={desktopInstall}
    />
  );
}

export default UpdateStartupPopup;
