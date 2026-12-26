'use client';

import { useEffect, useRef, useState } from 'react';
import { ChatList } from '@/components/chat-list';
import { ChatMessage } from '@/components/chat-message';
import { DocumentPicker } from '@/components/document-picker';
import { DocumentShelf } from '@/components/document-shelf';
import { QuestionBox } from '@/components/question-box';
import { Welcome } from '@/components/welcome';
import { useChats } from '@/hooks/use-chats';
import { useDocuments } from '@/hooks/use-documents';
import { ChatEntry } from '@/types/graphTypes';

const NO_MESSAGES: ChatEntry[] = [];

export default function Home() {
  const { documents, isUploading, upload, remove, open } = useDocuments();
  const chats = useChats();
  const { chat, answeringId, ask } = chats;
  const messages = chat?.messages ?? NO_MESSAGES;
  const [chosen, setChosen] = useState<string>();
  // The chosen PDF may have been removed since
  const documentId = documents.find(({ id }) => id === chosen)?.id;
  const askHere = (question: string) => ask(question, documentId);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' });
  }, [messages]);

  return (
    <div className="flex h-dvh flex-col md:flex-row">
      <aside className="max-h-[40dvh] shrink-0 overflow-y-auto border-b p-4 md:max-h-none md:w-72 md:border-b-0 md:border-e">
        <DocumentShelf
          documents={documents}
          isUploading={isUploading}
          onUpload={upload}
          onRemove={remove}
        />
        <ChatList
          chats={chats.chats}
          openId={chat?.id}
          onOpen={chats.open}
          onRemove={chats.remove}
        />
      </aside>
      <main className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex-1 overflow-y-auto px-4 md:px-8">
          <div className="mx-auto flex min-h-full max-w-3xl flex-col gap-4 py-6">
            {messages.length === 0 && (
              <Welcome hasDocuments={documents.length > 0} onAsk={askHere} />
            )}
            {messages.map((message, i) => (
              <ChatMessage
                key={i}
                message={message}
                isPending={
                  chat?.id === answeringId && i === messages.length - 1
                }
                onOpen={open}
              />
            ))}
            <div ref={end} />
          </div>
        </div>
        <div className="px-4 pb-4 md:px-8">
          <div className="mx-auto max-w-3xl">
            <DocumentPicker
              documents={documents}
              chosen={documentId}
              onChoose={setChosen}
            />
            <QuestionBox
              isAnswering={answeringId !== undefined}
              onAsk={askHere}
              onStop={chats.stop}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
