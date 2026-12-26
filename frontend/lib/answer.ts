import { PDFDocument } from '@/types/graphTypes';
import { StreamEvent } from './events';

export interface Answer {
  content: string;
  sources: PDFDocument[];
  notFound?: boolean;
}

/** The reply of the back end when the PDFs do not hold the answer (see backend/src/retrieval_graph/prompts.ts). */
const NOT_FOUND = 'NOT_FOUND';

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
      // While it arrives letter by letter, "NOT_F" must not appear on the page
      if (NOT_FOUND.startsWith(message.content.trim())) continue;
      answer = { ...answer, content: message.content };
      yield answer;
    } else if (event === 'updates') {
      const { retrieveDocuments, generateResponse } = data as {
        retrieveDocuments?: { documents?: PDFDocument[] };
        generateResponse?: { messages?: StreamedMessage[] };
      };
      if (retrieveDocuments?.documents) {
        answer = { ...answer, sources: retrieveDocuments.documents };
        yield answer;
      }
      const reply = generateResponse?.messages?.at(-1)?.content;
      if (typeof reply === 'string' && reply.trim() === NOT_FOUND) {
        answer = { content: '', sources: [], notFound: true };
        yield answer;
      }
    }
  }
}
