import type { Memory } from '@ai/shared';
import { cn, formatDate } from '@/lib/utils';
import { Brain, Clock } from 'lucide-react';

interface MemoryTimelineProps {
  memories: Memory[];
  className?: string;
}

export function MemoryTimeline({ memories, className }: MemoryTimelineProps) {
  if (memories.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-400">
        <Brain className="w-16 h-16 mb-4" />
        <p className="text-lg font-medium">暂无记忆</p>
      </div>
    );
  }

  return (
    <div className={cn('relative', className)}>
      {/* 时间线 */}
      <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-200 dark:bg-gray-700" />

      <div className="space-y-6">
        {memories.map((memory, _index) => (
          <div key={memory.id} className="relative flex gap-4 pl-10">
            {/* 节点 */}
            <div
              className={cn(
                'absolute left-3 w-3 h-3 rounded-full border-2 border-white dark:border-gray-800',
                memory.kind === 'long'
                  ? 'bg-blue-500'
                  : 'bg-purple-500',
              )}
            />

            {/* 内容 */}
            <div className="flex-1 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <span
                  className={cn(
                    'px-2 py-0.5 text-xs rounded',
                    memory.kind === 'long'
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                      : 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
                  )}
                >
                  {memory.kind === 'long' ? '长期记忆' : '情景记忆'}
                </span>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Clock className="w-3 h-3" />
                  <span>{formatDate(memory.createdAt)}</span>
                </div>
              </div>

              <p className="text-sm text-gray-700 dark:text-gray-300">
                {memory.content}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
