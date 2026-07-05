import { useEffect, useRef } from 'react';
import type { Message } from '@ai/shared';
import { useChatStore } from '@/stores/chatStore';
import { MessageList } from './MessageList';
import { Composer } from './Composer';
import { StreamingIndicator } from './StreamingIndicator';
import { cn } from '@/lib/utils';

interface ChatContainerProps {
  className?: string;
}

export function ChatContainer({ className }: ChatContainerProps) {
  const { messages, isStreaming, isLoading, error } = useChatStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* 消息区域 */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <MessageList messages={messages} />
        {isStreaming && <StreamingIndicator />}
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="px-4 py-2 text-sm text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-900/20">
          {error}
        </div>
      )}

      {/* 输入区域 */}
      <div className="border-t border-gray-200 dark:border-gray-700">
        <Composer disabled={isLoading || isStreaming} />
      </div>
    </div>
  );
}
