import { Document } from '@langchain/core/documents';

/** A page as the AI sees it. Other details, such as whose page it is, stay out of the question. */
export function formatDoc({ pageContent, metadata }: Document): string {
  const { filename, page } = metadata ?? {};
  const name = filename ? ` file=${JSON.stringify(filename)}` : '';
  const number = page ? ` page=${page}` : '';
  return `<document${name}${number}>\n${pageContent}\n</document>`;
}

export function formatDocs(docs: Document[] = []): string {
  return `<documents>\n${docs.map(formatDoc).join('\n')}\n</documents>`;
}
