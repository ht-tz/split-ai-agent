import type { Memory } from '@ai/shared';
import { cn } from '@/lib/utils';
import { MemoryCard } from './MemoryCard';
import { Brain } from 'lucide-react';

interface MemoryListProps {
  memories: Memory[];
  onDelete?: (id: string) => void;
  onEdit?: (memory: Memory) => void;
  className?: string;
}

export function MemoryList({
  memories,
  onDelete,
  onEdit,
  className,
}: MemoryListProps) {
  if (memories.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-400">
        <Brain className="w-16 h-16 mb-4" />
        <p className="text-lg font-medium">暂无记忆</p>
        <p className="text-sm">添加记忆来帮助 AI 更好地理解你</p>
      </div>
    );
  }

  return (
    <div className={cn('space-y-3', className)}>
      {memories.map((memory) => (
        <MemoryCard
          key={memory.id}
          memory={memory}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </div>
  );
}
