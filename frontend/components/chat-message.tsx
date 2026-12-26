import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTexts } from '@/hooks/use-texts';
import { cn } from '@/lib/utils';
import { ChatEntry, PDFDocument } from '@/types/graphTypes';

/** Every page once, even if several parts of it were used. */
function uniquePages(sources: PDFDocument[] = []) {
  const key = ({ metadata }: PDFDocument) =>
    `${metadata.documentId}/${metadata.page}`;
  return [...new Map(sources.map((source) => [key(source), source])).values()];
}

interface ChatMessageProps {
  message: ChatEntry;
  /** The answer is still being written. */
  isPending: boolean;
  onOpen: (source: PDFDocument) => void;
}

export function ChatMessage({ message, isPending, onOpen }: ChatMessageProps) {
  const { t } = useTexts();
  const [copied, setCopied] = useState(false);

  if (message.role === 'user') {
    return (
      <p
        dir="auto"
        className="ms-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-lg bg-primary px-4 py-2 text-primary-foreground"
      >
        {message.content}
      </p>
    );
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy text:', error);
    }
  };

  if (message.notFound) {
    return (
      <article className="rounded-lg border-2 border-dashed bg-transparent px-5 py-4">
        <p className="font-semibold">{t('notFound')}</p>
        <p className="mt-1 text-muted-foreground">{t('notFoundHelp')}</p>
      </article>
    );
  }

  const pages = uniquePages(message.sources);
  return (
    <article className="rounded-lg bg-card px-5 py-4 shadow-sm">
      {message.content ? (
        <p
          dir="auto"
          className={cn(
            'whitespace-pre-wrap leading-relaxed',
            message.failed && 'text-destructive',
          )}
        >
          {message.content}
        </p>
      ) : (
        <p
          role="status"
          className={cn('text-muted-foreground', isPending && 'animate-pulse')}
        >
          {t(
            isPending ? 'looking' : message.stopped ? 'stopped' : 'interrupted',
          )}
        </p>
      )}
      {message.content && message.stopped && (
        <p className="mt-2 text-sm text-muted-foreground">{t('stopped')}</p>
      )}
      {message.content && !message.failed && (
        <footer className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          {pages.map((source) => (
            <button
              key={`${source.metadata.documentId}/${source.metadata.page}`}
              type="button"
              title={t('openSource')}
              className="min-h-9 max-w-full truncate rounded-t-md border-b-2 border-primary bg-accent px-3 text-accent-foreground hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              onClick={() => onOpen(source)}
            >
              {t(
                'source',
                source.metadata.filename ?? 'PDF',
                source.metadata.page ?? '?',
              )}
            </button>
          ))}
          <Button
            variant="ghost"
            size="icon"
            className="ms-auto size-9"
            aria-label={t(copied ? 'copied' : 'copy')}
            onClick={copy}
          >
            {copied ? <Check /> : <Copy />}
          </Button>
        </footer>
      )}
    </article>
  );
}
