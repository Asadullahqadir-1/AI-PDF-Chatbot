import { DELETE, POST } from '@/app/api/threads/route';

const create = jest.fn();
const remove = jest.fn();

jest.mock('@/lib/workspace', () => ({ getWorkspace: async () => 'mine' }));
jest.mock('@/lib/langgraph-server', () => ({
  createServerClient: () => ({
    client: {
      threads: {
        create: (...args: unknown[]) => create(...args),
        delete: (...args: unknown[]) => remove(...args),
        get: async (id: string) => {
          if (id === 'gone') throw Object.assign(new Error(), { status: 404 });
          return { metadata: { workspace: id === 'my-chat' ? 'mine' : 'x' } };
        },
      },
    },
  }),
}));

const del = (query: string) =>
  DELETE(new Request(`http://localhost/api/threads${query}`));

it('starts a chat that belongs to this visitor', async () => {
  create.mockResolvedValue({ thread_id: '1' });
  expect(await (await POST()).json()).toEqual({ threadId: '1' });
  expect(create).toHaveBeenCalledWith({ metadata: { workspace: 'mine' } });
});

it('deletes only the chats of this visitor', async () => {
  expect((await del('?id=other-chat')).status).toBe(204);
  expect((await del('?id=gone')).status).toBe(204);
  expect((await del('')).status).toBe(400);
  expect(remove).not.toHaveBeenCalled();

  await del('?id=my-chat');
  expect(remove).toHaveBeenCalledWith('my-chat');
});
