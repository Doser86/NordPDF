import { Modal } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { Logo } from "@editor/ui/Logo";
import type { ReleaseNotes } from "@editor/services/updateService";
import hoveLight from "@editor/assets/brand/hove/hove-sort.png";
import hoveDark from "@editor/assets/brand/hove/hove-hvit.png";
import "@editor/components/shared/NordUpdateCard.css";

export type NordUpdateState = "idle" | "downloading" | "ready" | "installing" | "error";

export interface NordUpdateProgress {
  percent: number;
  downloaded: number;
  total: number | null;
}

interface NordUpdateCardProps {
  opened: boolean;
  currentVersion: string;
  latestVersion: string;
  notes: ReleaseNotes[];
  downloadSizeBytes: number | null;
  /** True where the app can download and install by itself (Windows, Linux). */
  canInstall: boolean;
  state: NordUpdateState;
  progress: NordUpdateProgress | null;
  onLater: () => void;
  onInstall: () => void;
  onRestart: () => void;
  onOpenDownloadPage: () => void;
}

const formatMb = (bytes: number) => `${Math.max(1, Math.round(bytes / 1_000_000))} MB`;

/**
 * ViddePDF's own update card: brand header with the logo and "old → new" version, the release notes
 * of every skipped version, and a footer that turns into a progress bar while the update downloads.
 */
export function NordUpdateCard({
  opened,
  currentVersion,
  latestVersion,
  notes,
  downloadSizeBytes,
  canInstall,
  state,
  progress,
  onLater,
  onInstall,
  onRestart,
  onOpenDownloadPage,
}: NordUpdateCardProps) {
  const { t } = useTranslation();
  const busy = state === "downloading" || state === "installing";
  const percent = Math.round(progress?.percent ?? 0);

  return (
    <Modal
      opened={opened}
      onClose={busy ? () => {} : onLater}
      withCloseButton={false}
      closeOnClickOutside={!busy}
      closeOnEscape={!busy}
      centered
      size={460}
      padding={0}
      radius="md"
      classNames={{ content: "nord-update" }}
      aria-label={t("nordUpdate.title", "New version of ViddePDF")}
    >
      <header className="nord-update__head">
        <Logo variant="iconOnly" iconHeight="3rem" />
        <div className="nord-update__head-text">
          <h2 className="nord-update__title">{t("nordUpdate.title", "New version of ViddePDF")}</h2>
          <div className="nord-update__versions">
            <span className="nord-update__version nord-update__version--old">{currentVersion}</span>
            <span className="nord-update__arrow" aria-hidden="true">→</span>
            <span className="nord-update__version nord-update__version--new">{latestVersion}</span>
          </div>
        </div>
      </header>

      <div className="nord-update__body">
        {notes.map((release) => (
          <section key={release.version} className="nord-update__release">
            {notes.length > 1 && <h3 className="nord-update__release-title">ViddePDF {release.version}</h3>}
            {release.sections.map((section, i) => (
              <div key={i} className="nord-update__section">
                {section.title && <h4 className="nord-update__section-title">{section.title}</h4>}
                {section.plain ? (
                  section.items.map((item, j) => (
                    <p key={j} className="nord-update__para">{item}</p>
                  ))
                ) : (
                  <ul className="nord-update__list">
                    {section.items.map((item, j) => (
                      <li key={j}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </section>
        ))}
      </div>

      <footer className="nord-update__foot">
        {state === "downloading" || state === "installing" ? (
          <div className="nord-update__progress" role="status">
            <div className="nord-update__progress-label">
              <span>
                {state === "installing"
                  ? t("nordUpdate.installing", "Installing…")
                  : t("nordUpdate.downloading", "Downloading…")}
              </span>
              {state === "downloading" && (
                <span className="nord-update__muted">
                  {progress?.total ? `${formatMb(progress.downloaded)} / ${formatMb(progress.total)} · ` : ""}
                  {percent} %
                </span>
              )}
            </div>
            <div className="nord-update__bar">
              <div
                className="nord-update__bar-fill"
                style={{ width: state === "installing" ? "100%" : `${percent}%` }}
              />
            </div>
          </div>
        ) : (
          <>
            <span className="nord-update__muted">
              {state === "ready"
                ? t("nordUpdate.ready", "Ready – restart to finish")
                : state === "error"
                  ? t("nordUpdate.error", "The download failed")
                  : downloadSizeBytes
                    ? formatMb(downloadSizeBytes)
                    : ""}
            </span>
            <div className="nord-update__buttons">
              {state !== "ready" && (
                <button type="button" className="nord-update__btn" onClick={onLater}>
                  {t("nordUpdate.later", "Later")}
                </button>
              )}
              {state === "ready" ? (
                <button type="button" className="nord-update__btn nord-update__btn--primary" onClick={onRestart} data-autofocus>
                  {t("nordUpdate.restart", "Restart now")}
                </button>
              ) : canInstall && state !== "error" ? (
                <button type="button" className="nord-update__btn nord-update__btn--primary" onClick={onInstall} data-autofocus>
                  {t("nordUpdate.install", "Update")}
                </button>
              ) : (
                <button type="button" className="nord-update__btn nord-update__btn--primary" onClick={onOpenDownloadPage} data-autofocus>
                  {t("nordUpdate.download", "Download")}
                </button>
              )}
            </div>
          </>
        )}
      </footer>

      <div className="nord-update__credit">
        <span>{t("nordUpdate.developedBy", "Developed by")}</span>
        <img className="nord-update__credit-logo nord-update__credit-logo--light" src={hoveLight} alt="Høve Automasjon & Design" />
        <img className="nord-update__credit-logo nord-update__credit-logo--dark" src={hoveDark} alt="Høve Automasjon & Design" />
      </div>
    </Modal>
  );
}
