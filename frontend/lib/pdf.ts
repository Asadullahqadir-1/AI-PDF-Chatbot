import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf';
import { Document } from '@langchain/core/documents';

/** Why a PDF could not be used. The page explains it in the visitor's language. */
export type Problem = 'locked' | 'unreadable' | 'scan' | 'notSaved';

export const problemOf = (error: unknown): Problem =>
  (error as Error)?.name === 'PasswordException' ? 'locked' : 'unreadable';

export interface PDFText {
  pages: Document[];
  /** The numbers of the pages without text, such as scans and photos. Answers cannot use them. */
  empty: number[];
}

/**
 * Reads the text of a PDF, one document for each page. The file stays in memory: writing it to the disk
 * under a name chosen by the visitor would let a name such as "../../x.pdf" end up in another folder.
 */
export async function processPDF(file: File): Promise<PDFText> {
  const loaded = await new PDFLoader(file).load();
  const pages = loaded
    .filter(({ pageContent }) => pageContent.trim())
    .map(
      ({ pageContent, metadata }) =>
        new Document({
          pageContent,
          metadata: { filename: file.name, page: metadata.loc?.pageNumber },
        }),
    );
  if (!pages.length) return { pages, empty: [] };

  // The loader leaves out pages without any text, so look which numbers are missing
  const withText = new Set(pages.map(({ metadata }) => metadata.page));
  const total: number = loaded[0].metadata.pdf?.totalPages ?? 0;
  const numbers = Array.from({ length: total }, (_, i) => i + 1);
  return { pages, empty: numbers.filter((page) => !withText.has(page)) };
}
