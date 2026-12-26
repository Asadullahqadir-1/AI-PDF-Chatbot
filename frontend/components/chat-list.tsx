import { Download, MessageSquarePlus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTexts } from '@/hooks/use-texts';
import { chatAsText, download, fileNameOf } from '@/lib/export';
import { cn } from '@/lib/utils';
import { Chat } from '@/types/graphTypes';

interface ChatListProps {
  chats: Chat[];
  openId?: string;
  onOpen: (id?: string) => void;
  onRemove: (chat: Chat) => void;
}

/** The earlier chats. They stay in this browser. */
export function ChatList({ chats, openId, onOpen, onRemove }: ChatListProps) {
  const { t } = useTexts();
  if (!chats.length) return null;
  return (
    <section className="mt-6">
      <h2 className="mb-2 font-semibold">{t('yourChats')}</h2>
      <Button
        variant="outline"
        className="mb-2 w-full"
        disabled={!openId}
        onClick={() => onOpen(undefined)}
      >
        <MessageSquarePlus /> {t('newChat')}
      </Button>
      <ul className="space-y-1">
        {chats.map((chat) => (
          <li
            key={chat.id}
            className={cn(
              'flex items-center rounded-md pe-1',
              chat.id === openId && 'bg-secondary',
            )}
          >
            <button
              type="button"
              dir="auto"
              aria-current={chat.id === openId}
              className="min-h-11 min-w-0 flex-1 truncate rounded-md px-3 text-start hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              onClick={() => onOpen(chat.id)}
            >
              {chat.title}
            </button>
            <Button
              variant="ghost"
              size="icon"
              className="size-9"
              aria-label={t('saveChat', chat.title)}
              title={t('saveChat', chat.title)}
              onClick={() =>
                download(fileNameOf(chat.title), chatAsText(chat, t))
              }
            >
              <Download />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-9"
              aria-label={t('deleteChat', chat.title)}
              onClick={() => onRemove(chat)}
            >
              <X />
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
