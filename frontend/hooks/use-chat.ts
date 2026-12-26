import { useRef, useState } from 'react';
import { readAnswer } from '@/lib/answer';
import { readEvents } from '@/lib/events';
import { ChatEntry } from '@/types/graphTypes';

async function startThread(): Promise<string> {
  const response = await fetch('/api/threads', { method: 'POST' });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data.threadId;
}

/** One chat: its messages, and a function that asks the next question. */
export function useChat() {
  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const [isAnswering, setIsAnswering] = useState(false);
  const threadId = useRef<string | null>(null);

  async function ask(question: string, documentId?: string) {
    if (isAnswering) return;
    const before: ChatEntry[] = [
      ...messages,
      { role: 'user', content: question },
    ];
    const show = (answer: Partial<ChatEntry>) =>
      setMessages([...before, { role: 'assistant', content: '', ...answer }]);

    setIsAnswering(true);
    show({});
    try {
      threadId.current ??= await startThread();
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: question,
          threadId: threadId.current,
          documentId,
        }),
      });
      if (!response.ok || !response.body) {
        throw new Error((await response.json()).error);
      }
      let isEmpty = true;
      for await (const answer of readAnswer(readEvents(response.body))) {
        isEmpty = !answer.content && !answer.notFound;
        show(answer);
      }
      if (isEmpty) throw new Error('The answer was empty. Please try again.');
    } catch (error) {
      console.error('Error asking a question:', error);
      show({
        failed: true,
        content:
          error instanceof Error && error.message
            ? error.message
            : 'Something went wrong. Please try again.',
      });
    } finally {
      setIsAnswering(false);
    }
  }

  return { messages, isAnswering, ask };
}
