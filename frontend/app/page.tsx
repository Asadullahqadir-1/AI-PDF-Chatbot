'use client';

import { useEffect, useRef, useState } from 'react';
import { ChatMessage } from '@/components/chat-message';
import { DocumentPicker } from '@/components/document-picker';
import { DocumentShelf } from '@/components/document-shelf';
import { QuestionBox } from '@/components/question-box';
import { Welcome } from '@/components/welcome';
import { useChat } from '@/hooks/use-chat';
import { useDocuments } from '@/hooks/use-documents';

export default function Home() {
  const { documents, isUploading, upload, remove, open } = useDocuments();
  const { messages, isAnswering, ask } = useChat();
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
      <aside className="max-h-[40dvh] shrink-0 overflow-y-auto border-b p-4 md:max-h-none md:w-72 md:border-b-0 md:border-r">
        <DocumentShelf
          documents={documents}
          isUploading={isUploading}
          onUpload={upload}
          onRemove={remove}
        />
      </aside>
      <main className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex-1 overflow-y-auto px-4 md:px-8">
          <div className="mx-auto flex min-h-full max-w-3xl flex-col gap-4 py-6">
            {messages.length === 0 && (
              <Welcome hasDocuments={documents.length > 0} onAsk={askHere} />
            )}
            {messages.map((message, i) => (
              <ChatMessage key={i} message={message} onOpen={open} />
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
            <QuestionBox disabled={isAnswering} onAsk={askHere} />
          </div>
        </div>
      </main>
    </div>
  );
}
