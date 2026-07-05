import type { PromptTemplate } from '@ai/shared';
import { cn, formatDate } from '@/lib/utils';
import { FileText, Plus, Trash2, Edit } from 'lucide-react';

interface PromptListProps {
  prompts: PromptTemplate[];
  onEdit?: (prompt: PromptTemplate) => void;
  onDelete?: (id: string) => void;
  onAdd?: () => void;
  className?: string;
}

export function PromptList({
  prompts,
  onEdit,
  onDelete,
  onAdd,
  className,
}: PromptListProps) {
  if (prompts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-400">
        <FileText className="w-16 h-16 mb-4" />
        <p className="text-lg font-medium">暂无提示词模板</p>
        <p className="text-sm mb-4">创建模板来提升 AI 对话效果</p>
        {onAdd && (
          <button
            onClick={onAdd}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
          >
            <Plus className="w-4 h-4" />
            创建模板
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={cn('space-y-3', className)}>
      {prompts.map((prompt) => (
        <div
          key={prompt.id}
          className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary/50 transition-colors"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {prompt.name}
                </h3>
                <span className="text-xs text-gray-500">v{prompt.version}</span>
              </div>

              {prompt.description && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2 line-clamp-2">
                  {prompt.description}
                </p>
              )}

              {prompt.variables && prompt.variables.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2">
                  {prompt.variables.map((variable) => (
                    <span
                      key={variable}
                      className="px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded"
                    >
                      {`{{${variable}}}`}
                    </span>
                  ))}
                </div>
              )}

              <p className="text-xs text-gray-500">
                更新于 {formatDate(prompt.updatedAt)}
              </p>
            </div>

            {/* 操作按钮 */}
            <div className="flex items-center gap-1 ml-2">
              {onEdit && (
                <button
                  onClick={() => onEdit(prompt)}
                  className="p-1 text-gray-400 hover:text-primary transition-colors"
                >
                  <Edit className="w-4 h-4" />
                </button>
              )}
              {onDelete && (
                <button
                  onClick={() => onDelete(prompt.id)}
                  className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
