import fs from 'fs';
import path from 'path';
import { processPDF } from '@/lib/pdf';

const open = (file: string, name = file) =>
  new File([fs.readFileSync(path.join(__dirname, '../files', file))], name);

it('keeps the name of the PDF and the number of every page', async () => {
  const pages = await processPDF(open('report.pdf', '../../report.pdf'));

  expect(pages.map((page) => page.metadata)).toEqual([
    { filename: '../../report.pdf', page: 1 },
    { filename: '../../report.pdf', page: 2 },
  ]);
  expect(pages[1].pageContent).toContain('45 million rupees');
});
