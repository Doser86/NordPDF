import { useEffect, useRef } from "react";
import { useFileHandler } from "@editor/hooks/useFileHandler";

interface ApnetFil {
  navn: string;
  data: Uint8Array<ArrayBuffer>;
}

interface NordpdfFiler {
  /** PDFs the app was started with (double-click in the file manager), handed over once. */
  hentVentende: () => Promise<ApnetFil[]>;
  /** PDFs opened while the app is already running. Returns an unsubscribe function. */
  paFiler: (cb: (filer: ApnetFil[]) => void) => () => void;
}

/**
 * Opens PDFs that the operating system hands to the ViddePDF desktop window (ViddePDF as the default
 * PDF app). Does nothing in the browser, where window.nordpdfFiler does not exist.
 */
export function DesktopFileOpener() {
  const { addFiles } = useFileHandler();
  const addFilesRef = useRef(addFiles);
  addFilesRef.current = addFiles;

  // Subscribe once: the pending files are handed over a single time, and re-running the effect
  // whenever addFiles changes identity would only add and drop listeners.
  useEffect(() => {
    const bro = (window as unknown as { nordpdfFiler?: NordpdfFiler }).nordpdfFiler;
    if (!bro) return;
    const apne = (filer: ApnetFil[]) => {
      if (!filer.length) return;
      void addFilesRef.current(filer.map((f) => new File([f.data], f.navn, { type: "application/pdf" })));
    };
    void bro.hentVentende().then(apne).catch(() => {});
    return bro.paFiler(apne);
  }, []);

  return null;
}
