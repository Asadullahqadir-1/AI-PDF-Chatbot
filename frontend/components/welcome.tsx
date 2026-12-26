import { Button } from '@/components/ui/button';

const QUESTIONS = [
  'What is this document about?',
  'List the most important dates and amounts.',
  'What does it ask me to do?',
];

interface WelcomeProps {
  hasDocuments: boolean;
  onAsk: (question: string) => void;
}

export function Welcome({ hasDocuments, onAsk }: WelcomeProps) {
  return (
    <div className="my-auto py-10">
      <h1 className="max-w-[16ch] text-balance text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
        Ask your PDF instead of reading all of it
      </h1>
      <p className="mt-4 max-w-prose text-lg text-muted-foreground">
        {hasDocuments
          ? 'Type a question below, or start with one of these.'
          : 'Add a contract, report or manual. Every answer shows the pages it came from, so you can check it.'}
      </p>
      {hasDocuments && (
        <div className="mt-6 flex flex-wrap gap-2">
          {QUESTIONS.map((question) => (
            <Button
              key={question}
              variant="outline"
              className="h-auto min-h-11 whitespace-normal text-left"
              onClick={() => onAsk(question)}
            >
              {question}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
