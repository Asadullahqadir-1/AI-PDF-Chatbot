import { Chat, PDFDocument } from '@/types/graphTypes';
import { TextKey } from './texts';

type Translate = (key: TextKey, ...values: (string | number)[]) => string;

/** Every page once, even if several parts of it were used. */
export function uniquePages(sources: PDFDocument[] = []) {
  const key = ({ metadata }: PDFDocument) =>
    `${metadata.documentId}/${metadata.page}`;
  return [...new Map(sources.map((source) => [key(source), source])).values()];
}

/** The whole chat as Markdown, with the pages below each answer. Failed answers stay out. */
export function chatAsText({ title, messages }: Chat, t: Translate): string {
  const parts = [`# ${title}`];
  for (const { role, content, sources, failed, notFound } of messages) {
    if (failed) continue;
    if (role === 'user') parts.push(`**${content}**`);
    else if (notFound) parts.push(t('notFound'));
    else if (content) {
      parts.push(content);
      const pages = uniquePages(sources).map(
        ({ metadata }) =>
          `- ${t('source', metadata.filename ?? 'PDF', metadata.page ?? '?')}`,
      );
      if (pages.length) parts.push(pages.join('\n'));
    }
  }
  return parts.join('\n\n') + '\n';
}

/** A name that every system accepts: Windows refuses signs such as ? and :. */
export const fileNameOf = (title: string) =>
  `${title.replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim() || 'chat'}.md`;

export function download(name: string, text: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/markdown' }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
