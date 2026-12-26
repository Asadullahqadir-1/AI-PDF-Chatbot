import { Document } from '@langchain/core/documents';
import { formatDocs } from '../../src/retrieval_graph/utils.js';

it('tells the AI the file and page, and nothing about the visitor', () => {
  const metadata = { filename: 'a.pdf', page: 2, workspace: 'secret' };
  const text = formatDocs([new Document({ pageContent: 'Text', metadata })]);

  expect(text).toContain('<document file="a.pdf" page=2>\nText\n</document>');
  expect(text).not.toContain('secret');
});
