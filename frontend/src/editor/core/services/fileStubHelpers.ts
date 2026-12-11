import { NordPDFFile, NordPDFFileStub } from "@editor/types/fileContext";
import {
  createChildStub,
  generateProcessedFileMetadata,
} from "@editor/contexts/file/fileActions";
import { createNordPDFFile } from "@editor/types/fileContext";
import { ToolId } from "@editor/types/toolId";

/**
 * Create NordPDFFiles and NordPDFFileStubs from exported files
 * Used when saving page editor changes to create version history
 */
export async function createNordPDFFilesAndStubs(
  files: File[],
  parentStub: NordPDFFileStub,
  toolId: ToolId,
  /** Shown instead of the tool's name in version history (a policy passes its pipeline name). */
  label?: string,
): Promise<{ nordpdfFiles: NordPDFFile[]; stubs: NordPDFFileStub[] }> {
  const nordpdfFiles: NordPDFFile[] = [];
  const stubs: NordPDFFileStub[] = [];

  for (const file of files) {
    const processedFileMetadata = await generateProcessedFileMetadata(file);
    const childStub = createChildStub(
      parentStub,
      { toolId, timestamp: Date.now(), ...(label ? { label } : {}) },
      file,
      processedFileMetadata?.thumbnailUrl,
      processedFileMetadata,
    );

    const nordpdfFile = createNordPDFFile(file, childStub.id);
    nordpdfFiles.push(nordpdfFile);
    stubs.push(childStub);
  }

  return { nordpdfFiles, stubs };
}
