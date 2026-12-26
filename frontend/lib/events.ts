export interface StreamEvent {
  event?: string;
  data?: unknown;
  error?: string;
}

/**
 * Reads the events that /api/chat sends. The network cuts the stream at any point, even in the middle
 * of a letter, so an event is used only when its last line has arrived.
 */
export async function* readEvents(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<StreamEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let rest = '';
  for (;;) {
    const { done, value } = await reader.read();
    rest += decoder.decode(value, { stream: !done });
    const events = rest.split('\n\n');
    rest = done ? '' : (events.pop() ?? '');
    for (const event of events) {
      if (event.startsWith('data: ')) yield JSON.parse(event.slice(6));
    }
    if (done) return;
  }
}
