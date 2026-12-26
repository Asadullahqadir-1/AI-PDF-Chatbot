import { NextResponse } from 'next/server';
import { retrievalAssistantStreamConfig } from '@/constants/graphConfigs';
import { createServerClient } from '@/lib/langgraph-server';
import { takeTurn, tooMany } from '@/lib/limits';
import { ownsThread } from '@/lib/threads';
import { getWorkspace } from '@/lib/workspace';

const problem = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

/** Asks one question and streams what the retrieval graph does, one JSON event at a time. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const { message, threadId, documentId } = body ?? {};
  if (typeof message !== 'string' || !message.trim()) {
    return problem('Message is required', 400);
  }
  if (typeof threadId !== 'string' || !threadId) {
    return problem('Thread ID is required', 400);
  }

  try {
    const workspace = await getWorkspace();
    if (!(await ownsThread(workspace, threadId))) {
      return problem('This chat does not exist.', 404);
    }

    const wait = takeTurn('QUESTIONS_PER_HOUR', request);
    if (wait) return tooMany(wait);

    const left = new AbortController();
    const { client } = createServerClient();
    const events = client.runs.stream(threadId, 'retrieval_graph', {
      input: { query: message },
      streamMode: ['messages', 'updates'],
      // When the visitor presses Stop or leaves, the AI stops too, instead of writing on for money
      signal: left.signal,
      onDisconnect: 'cancel',
      multitaskStrategy: 'interrupt',
      config: {
        configurable: {
          ...retrievalAssistantStreamConfig,
          // The visitor's own PDFs, or only the one that was chosen
          filterKwargs: {
            workspace,
            ...(typeof documentId === 'string' && { documentId }),
          },
        },
      },
    });

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (event: unknown) =>
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(event)}\n\n`),
          );
        try {
          for await (const event of events) send(event);
        } catch (error) {
          if (left.signal.aborted) return;
          console.error('Streaming error:', error);
          send({ error: 'The answer stopped halfway. Please try again.' });
        }
        if (!left.signal.aborted) controller.close();
      },
      cancel: () => left.abort(),
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error) {
    console.error('Error answering a question:', error);
    return problem('The question could not be sent. Please try again.', 500);
  }
}
