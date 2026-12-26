'use client';

import { createContext, ReactNode, useContext, useEffect } from 'react';
import { Language, translate } from '@/lib/texts';
import { useSaved } from './use-saved';

type Translate = (
  key: Parameters<typeof translate>[1],
  ...values: (string | number)[]
) => string;

const Context = createContext<{
  language: Language;
  setLanguage: (language: Language) => void;
  t: Translate;
}>({
  language: 'en',
  setLanguage: () => undefined,
  t: (key, ...values) => translate('en', key, ...values),
});

/** Gives every part of the page its texts in the chosen language, and remembers the choice. */
export function TextsProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useSaved<Language>('language', 'en');
  const language = saved === 'ur' ? 'ur' : 'en';

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ur' ? 'rtl' : 'ltr';
  }, [language]);

  return (
    <Context.Provider
      value={{
        language,
        setLanguage: (next) => setSaved(() => next),
        t: (key, ...values) => translate(language, key, ...values),
      }}
    >
      {children}
    </Context.Provider>
  );
}

export const useTexts = () => useContext(Context);
