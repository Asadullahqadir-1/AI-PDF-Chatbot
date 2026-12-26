import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
  const [copied, setCopied] = useState(false);

  if (message.role === 'user') {
    return (
      <p
        dir="auto"
        className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-lg bg-primary px-4 py-2 text-primary-foreground"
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
        <p className="font-semibold">I couldn&apos;t find this in your PDFs.</p>
        <p className="mt-1 text-muted-foreground">
          Try other words, or check that the right PDF is added and chosen.
        </p>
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
          {isPending
            ? 'Looking for the answer'
            : 'The page was closed before the answer was ready. Please ask again.'}
        </p>
      )}
      {message.content && !message.failed && (
        <footer className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          {pages.map((source) => (
            <button
              key={`${source.metadata.documentId}/${source.metadata.page}`}
              type="button"
              title="Open the PDF at this page"
              className="min-h-9 max-w-full truncate rounded-t-md border-b-2 border-primary bg-accent px-3 text-accent-foreground hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              onClick={() => onOpen(source)}
            >
              {source.metadata.filename}, page {source.metadata.page}
            </button>
          ))}
          <Button
            variant="ghost"
            size="icon"
            className="ml-auto size-9"
            aria-label={copied ? 'Copied' : 'Copy the answer'}
            onClick={copy}
          >
            {copied ? <Check /> : <Copy />}
          </Button>
        </footer>
      )}
    </article>
  );
}
