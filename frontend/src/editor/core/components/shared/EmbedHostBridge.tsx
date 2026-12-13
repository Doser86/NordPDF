import { useEffect, useRef } from "react";
import { useFileHandler } from "@editor/hooks/useFileHandler";

interface EmbedHostWindow {
  mtnLeggTil?: (navn: string, data: ArrayBuffer) => Promise<void>;
}

/**
 * Lets a page that embeds ViddePDF in an iframe (the MTN-reg portal's "Measure in drawing") hand it a
 * PDF: `window.mtnLeggTil(name, bytes)` opens the file as if the user had picked it. Outside an
 * embedding page nothing calls it.
 */
export function EmbedHostBridge() {
  const { addFiles } = useFileHandler();
  const addFilesRef = useRef(addFiles);
  addFilesRef.current = addFiles;

  useEffect(() => {
    const w = window as unknown as EmbedHostWindow;
    w.mtnLeggTil = async (navn, data) => {
      await addFilesRef.current([new File([data], navn, { type: "application/pdf" })]);
    };
    return () => {
      delete w.mtnLeggTil;
    };
  }, []);

  return null;
}
