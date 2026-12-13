import { NordPDFFileStub } from "@editor/types/fileContext";
import type { FolderId, FolderRecord } from "@editor/types/folder";

export type FileOrigin = "local" | "cloud" | "shared-with-me";

/** Browser-only files have neither a server copy nor a link to a file on disk. */
export function isBrowserOnlyFile(file: NordPDFFileStub): boolean {
  return getFileOrigin(file) === "local" && !file.localFilePath;
}

/** Local includes browser and disk copies without server storage; shared access takes precedence. */
export function getFileOrigin(file: NordPDFFileStub): FileOrigin {
  if (file.remoteSharedViaLink || file.remoteOwnedByCurrentUser === false) {
    return "shared-with-me";
  }
  if (file.remoteStorageId) {
    return "cloud";
  }
  return "local";
}

/** Local files without a known folder are hidden from ViddePDF library but remain in Recents. */
export function isUnfiledLocalFile(
  file: NordPDFFileStub,
  foldersById: ReadonlyMap<FolderId, FolderRecord>,
): boolean {
  return (
    getFileOrigin(file) === "local" &&
    (!file.folderId || !foldersById.has(file.folderId))
  );
}
