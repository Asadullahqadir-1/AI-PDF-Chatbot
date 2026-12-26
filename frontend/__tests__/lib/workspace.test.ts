import { getWorkspace } from '@/lib/workspace';

const get = jest.fn();
const set = jest.fn();
jest.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => get(name),
    set: (...args: unknown[]) => set(...args),
  }),
}));

it('gives every browser its own number and keeps it', async () => {
  const workspace = await getWorkspace();
  expect(set).toHaveBeenCalledWith(
    'workspace',
    workspace,
    expect.objectContaining({ httpOnly: true, sameSite: 'lax' }),
  );

  get.mockReturnValue({ value: workspace });
  expect(await getWorkspace()).toBe(workspace);
  expect(set).toHaveBeenCalledTimes(1);
});

it('does not trust a value that it did not make', async () => {
  get.mockReturnValue({ value: '{"$ne": 1}' });
  expect(await getWorkspace()).toMatch(/^[0-9a-f-]{36}$/);
});
