import { PDFDocument } from '@/types/graphTypes';
import { StreamEvent } from './events';

export interface Answer {
  content: string;
  sources: PDFDocument[];
}

interface StreamedMessage {
  id?: string;
  type?: string;
  content?: unknown;
}

/** Turns the events of one question into the answer so far, and yields it after every change. */
export async function* readAnswer(
  events: AsyncIterable<StreamEvent>,
): AsyncGenerator<Answer> {
  let answer: Answer = { content: '', sources: [] };
  // The step that decides whether to search also uses the AI, but its reply is not for the reader
  const hidden = new Set<string>();

  for await (const { event, data, error } of events) {
    if (error || event === 'error') {
      throw new Error(error ?? 'The AI could not finish the answer.');
    }
    if (event === 'messages/metadata') {
      const messages = data as Record<
        string,
        { metadata?: { langgraph_node?: string } }
      >;
      for (const [id, { metadata }] of Object.entries(messages)) {
        if (metadata?.langgraph_node === 'checkQueryType') hidden.add(id);
      }
    } else if (event === 'messages/partial') {
      const message = (data as StreamedMessage[]).at(-1);
      if (message?.type !== 'ai' || hidden.has(message.id ?? '')) continue;
      if (typeof message.content !== 'string') continue;
      answer = { ...answer, content: message.content };
      yield answer;
    } else if (event === 'updates') {
      const found = (
        data as { retrieveDocuments?: { documents?: PDFDocument[] } }
      ).retrieveDocuments?.documents;
      if (found) {
        answer = { ...answer, sources: found };
        yield answer;
      }
    }
  }
}
