import { Document } from '@langchain/core/documents';

const addDocuments = jest.fn();
const contains = jest.fn();

jest.mock('@supabase/supabase-js', () => ({
  createClient: () => ({ from: () => ({ delete: () => ({ contains }) }) }),
}));
jest.mock('@langchain/community/vectorstores/supabase', () => ({
  SupabaseVectorStore: class {
    asRetriever = () => ({ addDocuments });
  },
}));

process.env.SUPABASE_URL = 'http://localhost';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-key';
process.env.OPENAI_API_KEY = 'test-key';

import { graph } from '../../src/ingestion_graph/graph.js';

beforeEach(() => {
  addDocuments.mockReset();
  contains.mockReset().mockResolvedValue({ error: null });
});

describe('Ingestion graph', () => {
  it('stores new pages', async () => {
    const docs = [new Document({ pageContent: 'Text', metadata: {} })];
    await graph.invoke({ docs });

    expect(addDocuments.mock.calls[0][0][0].pageContent).toBe('Text');
    expect(contains).not.toHaveBeenCalled();
  });

  it('deletes the pages of one PDF', async () => {
    const remove = { workspace: 'mine', documentId: '1' };
    await graph.invoke({ remove });

    expect(contains).toHaveBeenCalledWith('metadata', remove);
    expect(addDocuments).not.toHaveBeenCalled();
  });

  it('never deletes everything, and reports a failure', async () => {
    await expect(graph.invoke({ remove: {} })).rejects.toThrow('exactly');
    expect(contains).not.toHaveBeenCalled();

    contains.mockResolvedValue({ error: { message: 'offline' } });
    await expect(graph.invoke({ remove: { a: '1' } })).rejects.toThrow(
      'offline',
    );
  });
});
