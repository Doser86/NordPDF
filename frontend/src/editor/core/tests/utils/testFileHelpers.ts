/**
 * Test utilities for creating NordPDFFile objects in tests
 */

import { rememberPdfAccess } from "@editor/services/pdfAccessService";
import { NordPDFFile, createNordPDFFile } from "@editor/types/fileContext";

/**
 * Create a NordPDFFile object for testing purposes
 */
export function createTestNordPDFFile(
  name: string,
  content: string = "test content",
  type: string = "application/pdf",
): NordPDFFile {
  const file = new File([content], name, { type });
  rememberUnprotectedPdf(file);
  return createNordPDFFile(file);
}

/**
 * Create multiple NordPDFFile objects for testing
 */
export function createTestFilesWithId(
  files: Array<{ name: string; content?: string; type?: string }>,
): NordPDFFile[] {
  return files.map(
    ({ name, content = "test content", type = "application/pdf" }) =>
      createTestNordPDFFile(name, content, type),
  );
}

/** Marks synthetic, unencrypted test bytes as already inspected at admission. */
export function rememberUnprotectedPdf(file: File): File {
  rememberPdfAccess(file, {
    password: "",
    encrypted: false,
    signed: false,
    ownerAuthenticated: false,
    permissions: -4,
    pageCount: 1,
  });
  return file;
}
