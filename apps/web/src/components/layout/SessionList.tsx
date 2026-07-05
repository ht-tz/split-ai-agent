import type { Session } from '@ai/shared';
import { cn, formatRelativeTime } from '@/lib/utils';
import { MessageSquare, Plus, Trash2 } from 'lucide-react';

interface SessionListProps {
  sessions: Session[];
  activeSessionId?: string;
  onSelect?: (session: Session) => void;
  onAdd?: () => void;
  onDelete?: (id: string) => void;
  className?: string;
}

export function SessionList({
  sessions,
  activeSessionId,
  onSelect,
  onAdd,
  onDelete,
  className,
}: SessionListProps) {
  if (sessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-gray-500 dark:text-gray-400">
        <MessageSquare className="w-12 h-12 mb-2" />
        <p className="text-sm mb-4">暂无会话</p>
        {onAdd && (
          <button
            onClick={onAdd}
            className="flex items-center gap-2 px-3 py-1.5 text-sm bg-primary text-white rounded-lg hover:bg-primary/90"
          >
            <Plus className="w-4 h-4" />
            新建会话
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={cn('space-y-1', className)}>
      {sessions.map((session) => {
        const isActive = session.id === activeSessionId;

        return (
          <div
            key={session.id}
            onClick={() => onSelect?.(session)}
            className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors',
              isActive
                ? 'bg-primary/10 text-primary'
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800',
            )}
          >
            <MessageSquare className="w-4 h-4 shrink-0" />

            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{session.title}</p>
              <p className="text-xs text-gray-500">
                {formatRelativeTime(session.updatedAt)}
              </p>
            </div>

            {onDelete && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(session.id);
                }}
                className="p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
