import { useState } from 'react';
import { ArrowUp, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTexts } from '@/hooks/use-texts';

interface QuestionBoxProps {
  isAnswering: boolean;
  onAsk: (question: string) => void;
  onStop: () => void;
}

export function QuestionBox({ isAnswering, onAsk, onStop }: QuestionBoxProps) {
  const { language, t } = useTexts();
  const [text, setText] = useState('');

  const send = () => {
    if (isAnswering || !text.trim()) return;
    onAsk(text.trim());
    setText('');
  };

  return (
    <form
      className="flex items-end gap-2 rounded-lg border-2 border-primary bg-card p-2"
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
    >
      <textarea
        // An empty box follows the page, and a question follows its own language
        dir={text ? 'auto' : language === 'ur' ? 'rtl' : 'ltr'}
        rows={1}
        value={text}
        aria-label={t('yourQuestion')}
        placeholder={t('askHint')}
        className="field-sizing-content max-h-40 min-h-11 flex-1 resize-none bg-transparent px-2 py-2.5 outline-none placeholder:text-muted-foreground"
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          // Enter sends, and Shift+Enter starts a new line. While a word is being composed, Enter ends it.
          if (
            event.key === 'Enter' &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault();
            send();
          }
        }}
      />
      {isAnswering ? (
        <Button
          key="stop"
          type="button"
          size="icon"
          className="size-11"
          aria-label={t('stop')}
          onClick={onStop}
        >
          <Square fill="currentColor" />
        </Button>
      ) : (
        <Button
          key="ask"
          type="submit"
          size="icon"
          className="size-11"
          aria-label={t('ask')}
          disabled={!text.trim()}
        >
          <ArrowUp />
        </Button>
      )}
    </form>
  );
}
