import { useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface QuestionBoxProps {
  disabled: boolean;
  onAsk: (question: string) => void;
}

export function QuestionBox({ disabled, onAsk }: QuestionBoxProps) {
  const [text, setText] = useState('');

  const send = () => {
    if (disabled || !text.trim()) return;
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
        dir="auto"
        rows={1}
        value={text}
        aria-label="Your question"
        placeholder="Ask about your PDFs"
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
      <Button
        type="submit"
        size="icon"
        className="size-11"
        aria-label="Ask"
        disabled={disabled || !text.trim()}
      >
        <ArrowUp />
      </Button>
    </form>
  );
}
