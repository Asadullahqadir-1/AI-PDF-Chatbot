import { POST } from '@/app/api/chat/route';

const stream = jest.fn();

jest.mock('@/lib/workspace', () => ({ getWorkspace: async () => 'mine' }));
jest.mock('@/lib/langgraph-server', () => ({
  createServerClient: () => ({
    client: {
      runs: { stream: (...args: unknown[]) => stream(...args) },
      threads: {
        get: async (id: string) => ({
          metadata: { workspace: id === 'other' ? 'theirs' : 'mine' },
        }),
      },
    },
  }),
}));

const ask = (body: object) =>
  POST(
    new Request('http://localhost:3000/api/chat', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  stream.mockReset();
  stream.mockImplementation(async function* () {
    yield { event: 'updates', data: {} };
  });
});

describe('POST /api/chat', () => {
  it('needs a question and a chat', async () => {
    expect((await ask({ threadId: '1' })).status).toBe(400);
    expect((await ask({ message: 'Hi' })).status).toBe(400);
    expect(stream).not.toHaveBeenCalled();
  });

  it('refuses the chat of somebody else', async () => {
    const response = await ask({ message: 'Hi', threadId: 'other' });
    expect(response.status).toBe(404);
    expect(stream).not.toHaveBeenCalled();
  });

  it('stops a visitor who asks too much', async () => {
    process.env.QUESTIONS_PER_HOUR = '0';
    const response = await ask({ message: 'Hi', threadId: '1' });
    delete process.env.QUESTIONS_PER_HOUR;
    expect(response.status).toBe(429);
    expect(Number(response.headers.get('Retry-After'))).toBeGreaterThan(0);
    expect(stream).not.toHaveBeenCalled();
  });

  it('stops the AI when the visitor stops reading', async () => {
    const response = await ask({ message: 'Hi', threadId: '1' });
    const { signal, onDisconnect } = stream.mock.calls[0][2];
    expect(signal.aborted).toBe(false);
    await response.body!.cancel();
    expect(signal.aborted).toBe(true);
    expect(onDisconnect).toBe('cancel');
  });

  it('searches only the PDFs of this visitor', async () => {
    const response = await ask({ message: 'Budget?', threadId: '1' });

    expect(await response.text()).toBe(
      'data: {"event":"updates","data":{}}\n\n',
    );
    const { configurable } = stream.mock.calls[0][2].config;
    expect(configurable.filterKwargs).toEqual({ workspace: 'mine' });
  });

  it('can search one PDF, but never outside this visitor', async () => {
    await ask({ message: 'Budget?', threadId: '1', documentId: 'a' });
    const { configurable } = stream.mock.calls[0][2].config;
    expect(configurable.filterKwargs).toEqual({
      workspace: 'mine',
      documentId: 'a',
    });

    const attack = { workspace: 'theirs' };
    await ask({ message: 'Budget?', threadId: '1', documentId: attack });
    expect(stream.mock.calls[1][2].config.configurable.filterKwargs).toEqual({
      workspace: 'mine',
    });
  });
});
