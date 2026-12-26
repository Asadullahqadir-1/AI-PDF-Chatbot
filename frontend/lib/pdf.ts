import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf';
import { Document } from '@langchain/core/documents';

/** Why a PDF could not be used. The page explains it in the visitor's language. */
export type Problem = 'locked' | 'unreadable';

export const problemOf = (error: unknown): Problem =>
  (error as Error)?.name === 'PasswordException' ? 'locked' : 'unreadable';

/**
 * Reads the text of a PDF, one document for each page. The file stays in memory: writing it to the disk
 * under a name chosen by the visitor would let a name such as "../../x.pdf" end up in another folder.
 */
export async function processPDF(file: File): Promise<Document[]> {
  const pages = await new PDFLoader(file).load();
  return pages.map(
    ({ pageContent, metadata }) =>
      new Document({
        pageContent,
        metadata: { filename: file.name, page: metadata.loc?.pageNumber },
      }),
  );
}
