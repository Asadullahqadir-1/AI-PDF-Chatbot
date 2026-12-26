import { NextRequest } from 'next/server';
import { POST } from '@/app/api/ingest/route';
import { processPDF } from '@/lib/pdf';

const wait = jest.fn();

jest.mock('@/lib/pdf', () => ({
  processPDF: jest.fn(),
  problemOf: () => 'unreadable',
}));
jest.mock('@/lib/workspace', () => ({ getWorkspace: async () => 'mine' }));
jest.mock('@/lib/langgraph-server', () => ({
  createServerClient: () => ({
    client: { runs: { wait: (...args: unknown[]) => wait(...args) } },
  }),
}));

const pdf = (name: string) =>
  new File(['%PDF-1.7'], name, { type: 'application/pdf' });

function upload(...files: File[]) {
  const body = new FormData();
  files.forEach((file) => body.append('files', file));
  const url = 'http://localhost:3000/api/ingest';
  return POST(new NextRequest(url, { method: 'POST', body }));
}

beforeEach(() => {
  wait.mockReset();
  (processPDF as jest.Mock).mockImplementation(async (file: File) => ({
    pages: [{ pageContent: 'Test content', metadata: { filename: file.name } }],
    empty: [],
  }));
});

describe('POST /api/ingest', () => {
  it('rejects empty requests, other files and more than five files', async () => {
    const text = new File(['hello'], 'notes.txt', { type: 'text/plain' });
    const many = Array.from({ length: 6 }, (_, i) => pdf(`${i}.pdf`));

    expect((await upload()).status).toBe(400);
    expect((await upload(text)).status).toBe(400);
    expect((await upload(...many)).status).toBe(400);
    expect(wait).not.toHaveBeenCalled();
  });

  it('counts every PDF of an upload against the limit', async () => {
    process.env.UPLOADS_PER_HOUR = '1';
    const response = await upload(pdf('a.pdf'), pdf('b.pdf'));
    delete process.env.UPLOADS_PER_HOUR;
    expect(response.status).toBe(429);
    expect(wait).not.toHaveBeenCalled();
  });

  it('sends the pages of every PDF to the ingestion graph', async () => {
    const response = await upload(pdf('a.pdf'), pdf('b.pdf'));

    expect(response.status).toBe(200);
    const { documents } = await response.json();
    const stored = wait.mock.calls.map(
      ([, , { input }]) => input.docs[0].metadata,
    );
    expect(stored).toEqual([
      { filename: 'a.pdf', workspace: 'mine', documentId: documents[0].id },
      { filename: 'b.pdf', workspace: 'mine', documentId: documents[1].id },
    ]);
  });

  it('names the PDFs that could not be read, and still uses the others', async () => {
    (processPDF as jest.Mock).mockRejectedValueOnce(new Error('damaged'));
    const response = await upload(pdf('bad.pdf'), pdf('good.pdf'));

    const { documents, problems } = await response.json();
    expect(problems).toEqual([{ name: 'bad.pdf', reason: 'unreadable' }]);
    expect(documents).toMatchObject([{ name: 'good.pdf', index: 1 }]);
  });

  it('explains scans, and PDFs that could not be saved', async () => {
    jest.spyOn(console, 'error').mockImplementation();
    const empty = { pages: [], empty: [] };
    (processPDF as jest.Mock).mockResolvedValueOnce(empty);
    wait.mockRejectedValueOnce(new Error('offline'));
    const response = await upload(pdf('scan.pdf'), pdf('b.pdf'));

    expect(await response.json()).toEqual({
      documents: [],
      problems: [
        { name: 'scan.pdf', reason: 'scan' },
        { name: 'b.pdf', reason: 'notSaved' },
      ],
    });
  });
});
