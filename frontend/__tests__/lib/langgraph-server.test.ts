import { Client } from '@langchain/langgraph-sdk';

jest.mock('@langchain/langgraph-sdk', () => ({ Client: jest.fn() }));

function connect(key?: string) {
  if (key) process.env.LANGCHAIN_API_KEY = key;
  else delete process.env.LANGCHAIN_API_KEY;
  jest.isolateModules(() => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    require('@/lib/langgraph-server').createServerClient();
  });
  return (Client as unknown as jest.Mock).mock.lastCall[0].defaultHeaders;
}

it('works without a LangSmith key, and sends the key if there is one', () => {
  expect(connect()).toEqual({});
  expect(connect('key-1')).toEqual({ 'X-Api-Key': 'key-1' });
});
