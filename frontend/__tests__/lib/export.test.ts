import { chatAsText, fileNameOf } from '@/lib/export';
import { TextKey, translate } from '@/lib/texts';

const t = (key: TextKey, ...values: (string | number)[]) =>
  translate('en', key, ...values);

it('writes the chat with each source page once, and without failed answers', () => {
  const source = {
    pageContent: '',
    metadata: { documentId: '1', filename: 'a.pdf', page: 2 },
  };
  const text = chatAsText(
    {
      id: '1',
      title: 'Budget',
      messages: [
        { role: 'user', content: 'What is the budget?' },
        { role: 'assistant', content: 'Sorry', failed: true },
        { role: 'user', content: 'The budget?' },
        {
          role: 'assistant',
          content: '45 million.',
          sources: [source, source],
        },
        { role: 'user', content: 'And in 1900?' },
        { role: 'assistant', content: '', notFound: true },
      ],
    },
    t,
  );
  expect(text).toBe(`# Budget

**What is the budget?**

**The budget?**

45 million.

- a.pdf, page 2

**And in 1900?**

I couldn't find this in your PDFs.
`);
});

it('makes a file name that Windows accepts, in every language', () => {
  expect(fileNameOf('What is "a/b": why?')).toBe('What is a b why.md');
  expect(fileNameOf('بجٹ کتنا ہے؟')).toBe('بجٹ کتنا ہے.md');
  expect(fileNameOf('???')).toBe('chat.md');
});
