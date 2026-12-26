import { Button } from '@/components/ui/button';
import { useTexts } from '@/hooks/use-texts';

const QUESTIONS = ['question1', 'question2', 'question3'] as const;

interface WelcomeProps {
  hasDocuments: boolean;
  onAsk: (question: string) => void;
}

export function Welcome({ hasDocuments, onAsk }: WelcomeProps) {
  const { t } = useTexts();
  return (
    <div className="my-auto py-10">
      <h1 className="max-w-[16ch] text-balance text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
        {t('heading')}
      </h1>
      <p className="mt-4 max-w-prose text-lg text-muted-foreground">
        {t(hasDocuments ? 'introReady' : 'introEmpty')}
      </p>
      {hasDocuments && (
        <div className="mt-6 flex flex-wrap gap-2">
          {QUESTIONS.map((question) => (
            <Button
              key={question}
              variant="outline"
              className="h-auto min-h-11 whitespace-normal text-start"
              onClick={() => onAsk(t(question))}
            >
              {t(question)}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
