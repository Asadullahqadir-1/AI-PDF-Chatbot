import { TEXTS, TextKey, translate } from '@/lib/texts';

const blanks = (text: string) => (text.match(/\{\d\}/g) ?? []).sort();

it('has every text in both languages, with the same blanks', () => {
  for (const key of Object.keys(TEXTS.en) as TextKey[]) {
    expect([key, blanks(TEXTS.ur[key])]).toEqual([key, blanks(TEXTS.en[key])]);
  }
});

it('fills in the blanks', () => {
  expect(translate('en', 'source', 'a$&.pdf', 2)).toBe('a$&.pdf, page 2');
  expect(translate('ur', 'source', 'a.pdf', 2)).toContain('\u2068a.pdf\u2069');
});
