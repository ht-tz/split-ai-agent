import type { Memory } from '@ai/shared';
import { cn, formatDate } from '@/lib/utils';
import { Brain, Clock, Star, Trash2, Edit } from 'lucide-react';

interface MemoryCardProps {
  memory: Memory;
  onDelete?: (id: string) => void;
  onEdit?: (memory: Memory) => void;
  className?: string;
}

const kindConfig = {
  long: {
    label: '长期记忆',
    bgClass: 'bg-blue-50 dark:bg-blue-900/20',
    textClass: 'text-blue-600 dark:text-blue-400',
  },
  episodic: {
    label: '情景记忆',
    bgClass: 'bg-purple-50 dark:bg-purple-900/20',
    textClass: 'text-purple-600 dark:text-purple-400',
  },
};

export function MemoryCard({
  memory,
  onDelete,
  onEdit,
  className,
}: MemoryCardProps) {
  const config = kindConfig[memory.kind];

  return (
    <div
      className={cn(
        'p-4 border border-gray-200 dark:border-gray-700 rounded-lg',
        'hover:border-primary/50 transition-colors',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'w-8 h-8 rounded-full flex items-center justify-center shrink-0',
            config.bgClass,
          )}
        >
          <Brain className={cn('w-4 h-4', config.textClass)} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span
              className={cn(
                'px-2 py-0.5 text-xs rounded',
                config.bgClass,
                config.textClass,
              )}
            >
              {config.label}
            </span>
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Star className="w-3 h-3" />
              <span>重要度: {memory.importance}/10</span>
            </div>
          </div>

          <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
            {memory.content}
          </p>

          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Clock className="w-3 h-3" />
            <span>{formatDate(memory.createdAt)}</span>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex items-center gap-1">
          {onEdit && (
            <button
              onClick={() => onEdit(memory)}
              className="p-1 text-gray-400 hover:text-primary transition-colors"
            >
              <Edit className="w-4 h-4" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(memory.id)}
              className="p-1 text-gray-400 hover:text-red-500 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
