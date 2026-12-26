import { Answer, readAnswer } from '@/lib/answer';
import { readEvents } from '@/lib/events';

/** A stream that arrives in pieces of the given size, as on a slow connection. */
function stream(events: unknown[], size: number) {
  const bytes = new TextEncoder().encode(
    events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join(''),
  );
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (let at = 0; at < bytes.length; at += size) {
        controller.enqueue(bytes.slice(at, at + size));
      }
      controller.close();
    },
  });
}

async function last(events: unknown[], size = 7) {
  let answer: Answer | undefined;
  for await (answer of readAnswer(readEvents(stream(events, size))));
  return answer;
}

const partial = (id: string, content: string) => ({
  event: 'messages/partial',
  data: [{ id, type: 'ai', content }],
});
const step = (id: string, langgraph_node: string) => ({
  event: 'messages/metadata',
  data: { [id]: { metadata: { langgraph_node } } },
});
const page = { pageContent: 'Budget\n\n2.5M', metadata: { filename: 'a.pdf' } };
const conversation = [
  { event: 'metadata', data: { run_id: '1' } },
  step('router', 'checkQueryType'),
  partial('router', '{"route":"retrieve"}'),
  { event: 'updates', data: { retrieveDocuments: { documents: [page] } } },
  step('reply', 'generateResponse'),
  partial('reply', 'بجٹ'),
  partial('reply', 'بجٹ 2.5 ملین ہے۔'),
  { event: 'updates', data: { generateResponse: { messages: [] } } },
];

it.each([1, 7, 50, 100_000])(
  'loses nothing when the stream arrives in pieces of %i bytes',
  async (size) => {
    expect(await last(conversation, size)).toEqual({
      content: 'بجٹ 2.5 ملین ہے۔',
      sources: [page],
    });
  },
);

it('shows an answer that starts with a curly bracket', async () => {
  const answer = await last([partial('reply', '{4} is the answer.')]);
  expect(answer?.content).toBe('{4} is the answer.');
});

it('says that nothing was found, without showing the code word', async () => {
  const events = [
    partial('reply', 'NOT'),
    partial('reply', 'NOT_FOUND'),
    {
      event: 'updates',
      data: { generateResponse: { messages: [{ content: 'NOT_FOUND' }] } },
    },
  ];
  const seen = [];
  for await (const answer of readAnswer(readEvents(stream(events, 9)))) {
    seen.push(answer);
  }
  expect(seen).toEqual([{ content: '', sources: [], notFound: true }]);
});

it('reports a problem instead of waiting for ever', async () => {
  await expect(last([{ error: 'Broken' }])).rejects.toThrow('Broken');
  await expect(last([{ event: 'error', data: {} }])).rejects.toThrow();
});
