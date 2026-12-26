import { Button } from '@/components/ui/button';
import { useTexts } from '@/hooks/use-texts';

/** Written in the language that it switches to. */
export function LanguageButton() {
  const { language, setLanguage } = useTexts();
  const other = language === 'ur' ? 'en' : 'ur';
  return (
    <Button
      variant="link"
      lang={other}
      className="h-9 shrink-0 px-1"
      style={{ fontFamily: 'system-ui' }} // one word is not worth loading a font
      onClick={() => setLanguage(other)}
    >
      {other === 'ur' ? 'اردو' : 'English'}
    </Button>
  );
}
