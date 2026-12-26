/** The real graph with a stand-in for the AI model and the database, so the tests need no keys and cost nothing. */
import { Document } from '@langchain/core/documents';
import { AIMessage, BaseMessage } from '@langchain/core/messages';

const invoke = jest.fn();
const route = jest.fn();
const search = jest.fn();

jest.mock('../../src/shared/utils.js', () => ({
  loadChatModel: async () => ({
    invoke,
    withStructuredOutput: () => ({ invoke: route }),
  }),
}));
jest.mock('../../src/shared/retrieval.js', () => ({
  makeRetriever: async () => ({ invoke: search }),
}));

import { graph } from '../../src/retrieval_graph/graph.js';

const page = (text: string, uuid: string) =>
  new Document({ pageContent: text, metadata: { uuid } });

/** Everything that was sent to the model in one call, as one text. */
const sent = (call: number) =>
  (invoke.mock.calls[call][0] as BaseMessage[])
    .map((message) => String(message.content))
    .join('\n');

beforeEach(() => {
  jest.resetAllMocks();
  invoke.mockResolvedValue(new AIMessage('The answer.'));
});

describe('Retrieval graph', () => {
  it('answers from the pages that were found', async () => {
    route.mockResolvedValue({ route: 'retrieve' });
    search.mockResolvedValue([page('The budget is $2.5M.', '1')]);

    const result = await graph.invoke({ query: 'What is the budget?' });

    expect(search).toHaveBeenCalledWith('What is the budget?');
    expect(sent(0)).toContain('The budget is $2.5M.');
    expect(result.messages.map((message) => message.content)).toEqual([
      'What is the budget?',
      'The answer.',
    ]);
  });

  it('does not send the pages of an earlier question again', async () => {
    route.mockResolvedValue({ route: 'retrieve' });
    search.mockResolvedValueOnce([page('The budget is $2.5M.', '1')]);
    search.mockResolvedValueOnce([page('The deadline is in May.', '2')]);

    const first = await graph.invoke({ query: 'What is the budget?' });
    const second = await graph.invoke({ ...first, query: 'And the deadline?' });

    expect(second.documents).toHaveLength(1);
    expect(sent(1)).toContain('The deadline is in May.');
    expect(sent(1)).not.toContain('$2.5M');
  });

  it('says that nothing was found, without asking the model', async () => {
    route.mockResolvedValue({ route: 'retrieve' });
    search.mockResolvedValue([]);

    const result = await graph.invoke({ query: 'What is the budget?' });

    expect(result.messages[1].content).toBe('NOT_FOUND');
    expect(invoke).not.toHaveBeenCalled();
  });

  it('does not search for a general question', async () => {
    route.mockResolvedValue({ route: 'direct' });

    const result = await graph.invoke({ query: 'What is 2+2?' });

    expect(search).not.toHaveBeenCalled();
    expect(result.messages).toHaveLength(2);
  });

  it('remembers earlier messages in a general answer too', async () => {
    route.mockResolvedValue({ route: 'direct' });

    const first = await graph.invoke({ query: 'My name is Asad.' });
    await graph.invoke({ ...first, query: 'What is my name?' });

    expect(sent(1)).toBe('My name is Asad.\nThe answer.\nWhat is my name?');
  });
});
