import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import localFont from 'next/font/local';
import { Toaster } from '@/components/ui/toaster';
import { TextsProvider } from '@/hooks/use-texts';

import './globals.css';

/** For Urdu. The browser loads it only when the page shows Urdu letters. */
const nastaliq = localFont({
  src: './fonts/nastaliq.woff2',
  variable: '--font-nastaliq',
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: 'unicode-range',
      value: 'U+0600-06FF, U+0750-077F, U+200C-200F, U+FB50-FDFF, U+FE70-FEFC',
    },
  ],
});

export const metadata: Metadata = {
  title: 'Ask your PDF',
  description:
    'Upload PDFs and ask questions about them. Every answer shows the pages it came from.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={`${GeistSans.variable} ${nastaliq.variable}`}>
        <TextsProvider>
          {children}
          <Toaster />
        </TextsProvider>
      </body>
    </html>
  );
}
