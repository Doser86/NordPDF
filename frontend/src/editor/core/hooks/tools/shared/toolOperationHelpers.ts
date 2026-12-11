import {
  NordPDFFile,
  FileId,
  NordPDFFileStub,
  createNordPDFFile,
  ProcessedFileMetadata,
  createNewNordPDFFileStub,
} from "@editor/types/fileContext";

/**
 * Builds parallel inputFileIds and inputNordPDFFileStubs arrays from the valid input files.
 * Falls back to a fresh stub when the file is not found in the current context state
 * (e.g. it was removed between operation start and this point).
 */
export function buildInputTracking(
  validFiles: NordPDFFile[],
  selectors: {
    getNordPDFFileStub: (id: FileId) => NordPDFFileStub | undefined;
  },
): { inputFileIds: FileId[]; inputNordPDFFileStubs: NordPDFFileStub[] } {
  const inputFileIds: FileId[] = [];
  const inputNordPDFFileStubs: NordPDFFileStub[] = [];
  for (const file of validFiles) {
    const fileId = file.fileId;
    const record = selectors.getNordPDFFileStub(fileId);
    if (record) {
      inputFileIds.push(fileId);
      inputNordPDFFileStubs.push(record);
    } else {
      console.debug(`No file stub found for file: ${file.name}`);
      inputFileIds.push(fileId);
      inputNordPDFFileStubs.push(createNewNordPDFFileStub(file, fileId));
    }
  }
  return { inputFileIds, inputNordPDFFileStubs };
}

/**
 * Creates parallel outputNordPDFFileStubs and outputNordPDFFiles arrays from processed files.
 * The stubFactory determines how each stub is constructed (child version vs fresh root).
 */
export function buildOutputPairs(
  processedFiles: File[],
  thumbnails: string[],
  metadataArray: Array<ProcessedFileMetadata | undefined>,
  stubFactory: (
    file: File,
    thumbnail: string,
    metadata: ProcessedFileMetadata | undefined,
    index: number,
  ) => NordPDFFileStub,
): {
  outputNordPDFFileStubs: NordPDFFileStub[];
  outputNordPDFFiles: NordPDFFile[];
} {
  const outputNordPDFFileStubs = processedFiles.map((file, index) =>
    stubFactory(file, thumbnails[index], metadataArray[index], index),
  );
  const outputNordPDFFiles = processedFiles.map((file, index) =>
    createNordPDFFile(file, outputNordPDFFileStubs[index].id),
  );
  return { outputNordPDFFileStubs, outputNordPDFFiles };
}
