import { useRef, useState } from 'react';
import { readAnswer } from '@/lib/answer';
import { readEvents } from '@/lib/events';
import { Chat, ChatEntry, PDFDocument } from '@/types/graphTypes';
import { useSaved } from './use-saved';
import { useTexts } from './use-texts';

const MOST_CHATS = 30;

/** The chat could not be started at all, most likely because the back end is not running. */
class Offline extends Error {}

/** This visitor asked too many questions in one hour. */
class TooMany extends Error {}

async function startThread(): Promise<string> {
  const response = await fetch('/api/threads', { method: 'POST' });
  if (!response.ok) throw new Offline();
  return (await response.json()).threadId;
}

const send = (
  signal: AbortSignal,
  message: string,
  threadId: string,
  documentId?: string,
) =>
  fetch('/api/chat', {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, threadId, documentId }),
  });

/** A source without the text of the page, which would fill up the browser's storage. */
const slim = ({ metadata }: PDFDocument): PDFDocument => ({
  pageContent: '',
  metadata: {
    documentId: metadata.documentId,
    filename: metadata.filename,
    page: metadata.page,
  },
});

/** All chats of this visitor, and a function that asks the next question in the open one. */
export function useChats() {
  const { t } = useTexts();
  const [chats, setChats] = useSaved<Chat[]>('chats', []);
  const [openId, setOpenId] = useState<string>();
  const [answeringId, setAnsweringId] = useState<string>();
  const running = useRef<AbortController>(undefined);
  const chat = chats.find(({ id }) => id === openId);

  const change = (id: string, values: Partial<Chat>) =>
    setChats((old) =>
      old.map((other) => (other.id === id ? { ...other, ...values } : other)),
    );

  async function ask(question: string, documentId?: string) {
    if (answeringId) return;
    const id = chat?.id ?? `${Date.now()}-${chats.length}`;
    const before: ChatEntry[] = [
      ...(chat?.messages ?? []),
      { role: 'user', content: question },
    ];
    const show = (answer: Partial<ChatEntry>) =>
      change(id, {
        messages: [...before, { role: 'assistant', content: '', ...answer }],
      });

    const { signal } = (running.current = new AbortController());
    setAnsweringId(id);
    if (!chat) {
      const title = question.slice(0, 60);
      setChats((old) =>
        [{ id, title, messages: [] }, ...old].slice(0, MOST_CHATS),
      );
      setOpenId(id);
    }
    let latest: Partial<ChatEntry> = {};
    show(latest);
    try {
      let threadId = chat?.threadId ?? (await startThread());
      let response = await send(signal, question, threadId, documentId);
      if (response.status === 404) {
        // The back end forgot this chat, for example after a new installation. Go on in a new one.
        threadId = await startThread();
        response = await send(signal, question, threadId, documentId);
      }
      if (response.status === 429) throw new TooMany();
      if (!response.ok || !response.body) {
        throw new Error(`The server replied with ${response.status}`);
      }
      change(id, { threadId });
      let isEmpty = true;
      for await (const answer of readAnswer(readEvents(response.body))) {
        isEmpty = !answer.content && !answer.notFound;
        latest = { ...answer, sources: answer.sources.map(slim) };
        show(latest);
      }
      if (isEmpty) throw new Error('The answer was empty');
    } catch (error) {
      if (signal.aborted) {
        show({ ...latest, stopped: true });
        return;
      }
      console.error('Error asking a question:', error);
      const reason =
        error instanceof Offline
          ? 'offline'
          : error instanceof TooMany
            ? 'tooMany'
            : 'failed';
      show({ failed: true, content: t(reason) });
    } finally {
      setAnsweringId(undefined);
    }
  }

  async function remove({ id, threadId }: Chat) {
    if (threadId) {
      const url = `/api/threads?id=${threadId}`;
      const response = await fetch(url, { method: 'DELETE' }).catch(() => null);
      if (!response?.ok) return false;
    }
    setChats((old) => old.filter((other) => other.id !== id));
    return true;
  }

  const stop = () => running.current?.abort();

  return { chats, chat, answeringId, ask, stop, open: setOpenId, remove };
}
