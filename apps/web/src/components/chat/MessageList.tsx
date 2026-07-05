import type { Message } from '@ai/shared';
import { MessageItem } from './MessageItem';
import { cn } from '@/lib/utils';
import { MessageSquare } from 'lucide-react';

interface MessageListProps {
  messages: Message[];
  className?: string;
}

export function MessageList({ messages, className }: MessageListProps) {
  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
        <MessageSquare className="w-16 h-16 mb-4" />
        <p className="text-lg font-medium">开始对话</p>
        <p className="text-sm">发送消息开始与 AI 助手交流</p>
      </div>
    );
  }

  return (
    <div className={cn('space-y-4 p-4', className)}>
      {messages.map((message) => (
        <MessageItem key={message.id} message={message} />
      ))}
    </div>
  );
}
