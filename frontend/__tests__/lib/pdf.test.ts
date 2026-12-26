import fs from 'fs';
import path from 'path';
import { problemOf, processPDF } from '@/lib/pdf';

const open = (file: string, name = file) =>
  new File([fs.readFileSync(path.join(__dirname, '../files', file))], name);

it('keeps the name of the PDF and the number of every page', async () => {
  const { pages, empty } = await processPDF(
    open('report.pdf', '../../report.pdf'),
  );

  expect(pages.map((page) => page.metadata)).toEqual([
    { filename: '../../report.pdf', page: 1 },
    { filename: '../../report.pdf', page: 2 },
  ]);
  expect(empty).toEqual([]);
  expect(pages[1].pageContent).toContain('45 million rupees');
});

it('says why a PDF cannot be read', async () => {
  const reason = (file: File) => processPDF(file).catch(problemOf);

  expect(await reason(open('locked.pdf'))).toBe('locked');
  expect(await reason(new File(['%PDF-1.4 oops'], 'x.pdf'))).toBe('unreadable');
});

it('finds the pages without text', async () => {
  const half = await processPDF(open('half-scan.pdf'));
  expect(half.pages).toHaveLength(1);
  expect(half.empty).toEqual([2]);

  expect((await processPDF(open('scan.pdf'))).pages).toEqual([]);
});
