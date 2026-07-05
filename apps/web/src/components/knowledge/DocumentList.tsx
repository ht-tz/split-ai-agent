import type { Document } from '@ai/shared';
import { cn, formatDate } from '@/lib/utils';
import { FileText, Trash2, Search } from 'lucide-react';

interface DocumentListProps {
  documents: Document[];
  onDelete?: (id: string) => void;
  onSelect?: (doc: Document) => void;
  className?: string;
}

export function DocumentList({
  documents,
  onDelete,
  onSelect,
  className,
}: DocumentListProps) {
  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-400">
        <FileText className="w-16 h-16 mb-4" />
        <p className="text-lg font-medium">暂无文档</p>
        <p className="text-sm">上传文档来构建知识库</p>
      </div>
    );
  }

  return (
    <div className={cn('space-y-2', className)}>
      {documents.map((doc) => (
        <div
          key={doc.id}
          onClick={() => onSelect?.(doc)}
          className={cn(
            'flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg',
            'hover:border-primary/50 transition-colors cursor-pointer',
          )}
        >
          <FileText className="w-5 h-5 text-gray-500 shrink-0" />

          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
              {doc.name}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {formatDate(doc.createdAt)}
            </p>
          </div>

          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(doc.id);
              }}
              className="p-1 text-gray-400 hover:text-red-500 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
