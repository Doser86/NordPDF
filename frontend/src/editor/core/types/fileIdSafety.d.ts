/**
 * Type safety declarations to prevent file.name/UUID confusion
 */

import { FileId, NordPDFFile } from "@editor/types/fileContext";

declare global {
  namespace FileIdSafety {
    // Mark functions that should never accept file.name as parameters
    type SafeFileIdFunction<T extends (...args: never[]) => unknown> =
      T extends (...args: infer P) => infer _R
        ? P extends readonly [string, ...unknown[]]
          ? never // Reject string parameters in first position for FileId functions
          : T
        : T;

    // Mark functions that should only accept NordPDFFile, not regular File
    type NordPDFFileOnlyFunction<T extends (...args: never[]) => unknown> =
      T extends (...args: infer P) => infer _R
        ? P extends readonly [File, ...unknown[]]
          ? never // Reject File parameters in first position for NordPDFFile functions
          : T
        : T;

    // Utility type to enforce NordPDFFile usage
    type RequireNordPDFFile<T> = T extends File ? NordPDFFile : T;
  }

  // Extend Window interface for debugging
  interface Window {
    __FILE_ID_DEBUG?: boolean;
  }
}

// Augment FileContext types to prevent bypassing NordPDFFile
declare module "../contexts/FileContext" {
  export interface StrictFileContextActions {
    pinFile: (file: NordPDFFile) => void; // Must be NordPDFFile
    unpinFile: (file: NordPDFFile) => void; // Must be NordPDFFile
    addFiles: (
      files: File[],
      options?: { insertAfterPageId?: string },
    ) => Promise<NordPDFFile[]>; // Returns NordPDFFile
    consumeFiles: (
      inputFileIds: FileId[],
      outputFiles: File[],
    ) => Promise<NordPDFFile[]>; // Returns NordPDFFile
  }

  export interface StrictFileContextSelectors {
    getFile: (id: FileId) => NordPDFFile | undefined; // Returns NordPDFFile
    getFiles: (ids?: FileId[]) => NordPDFFile[]; // Returns NordPDFFile[]
    isFilePinned: (file: NordPDFFile) => boolean; // Must be NordPDFFile
  }
}

export {};
