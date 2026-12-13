/**
 * Bridge the ViddePDF desktop window exposes on `window.nordpdfOppdatering` (desktop/preload.js).
 * Absent in a plain browser, where the update dialog only links to the download page.
 */
export interface DesktopUpdater {
  /** "linux" | "win32" | "darwin" — decides which installer the dialog sizes and whether it can install. */
  plattform: string;
  /** False where the app cannot replace itself (unsigned macOS); the dialog then offers the download page. */
  kanInstallere: boolean;
  /** Downloads the update; resolves true once it is ready to install, false on failure. Never rejects. */
  lastNed: () => Promise<boolean>;
  /** Stops the engine and installs the downloaded update, restarting ViddePDF. */
  installerOgStartPaNytt: () => Promise<void>;
  /** Download progress 0–100 with byte counts; returns an unsubscribe function. */
  paFremdrift: (cb: (p: { prosent: number; lastet: number; totalt: number | null }) => void) => () => void;
}

export function getDesktopUpdater(): DesktopUpdater | null {
  const bridge = (window as unknown as { nordpdfOppdatering?: DesktopUpdater }).nordpdfOppdatering;
  return bridge ?? null;
}

export const INSTALLER_SUFFIXES: Record<string, string[]> = {
  win32: ["-win-x64.exe"],
  darwin: ["-mac-arm64.dmg", "-mac-x64.dmg"],
  linux: ["-linux-amd64.deb"],
};
