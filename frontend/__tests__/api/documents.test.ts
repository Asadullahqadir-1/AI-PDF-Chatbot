import { DELETE } from '@/app/api/documents/route';

const wait = jest.fn();
jest.mock('@/lib/workspace', () => ({ getWorkspace: async () => 'mine' }));
jest.mock('@/lib/langgraph-server', () => ({
  createServerClient: () => ({
    client: { runs: { wait: (...args: unknown[]) => wait(...args) } },
  }),
}));

const remove = (query: string) =>
  DELETE(new Request(`http://localhost/api/documents${query}`));

it('deletes one PDF, and only from this visitor', async () => {
  expect((await remove('?id=1')).status).toBe(204);
  expect(wait.mock.calls[0][2].input).toEqual({
    remove: { workspace: 'mine', documentId: '1' },
  });
  expect((await remove('')).status).toBe(400);
});

it('says so when it did not work', async () => {
  jest.spyOn(console, 'error').mockImplementation();
  wait.mockRejectedValue(new Error('offline'));
  expect((await remove('?id=1')).status).toBe(500);
});
