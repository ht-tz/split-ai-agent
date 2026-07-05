import type { Agent } from '@ai/shared';
import { cn } from '@/lib/utils';
import { Bot, Tag, Play } from 'lucide-react';

interface AgentCardProps {
  agent: Agent;
  onSelect?: (agent: Agent) => void;
  className?: string;
}

export function AgentCard({ agent, onSelect, className }: AgentCardProps) {
  return (
    <div
      onClick={() => onSelect?.(agent)}
      className={cn(
        'p-4 border border-gray-200 dark:border-gray-700 rounded-lg',
        'hover:border-primary/50 hover:shadow-md transition-all cursor-pointer',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        {/* 头像 */}
        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
          {agent.avatar ? (
            <img
              src={agent.avatar}
              alt={agent.name}
              className="w-10 h-10 rounded-full"
            />
          ) : (
            <Bot className="w-5 h-5 text-primary" />
          )}
        </div>

        {/* 内容 */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
              {agent.name}
            </h3>
            {agent.published && (
              <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded">
                已发布
              </span>
            )}
          </div>

          {agent.description && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
              {agent.description}
            </p>
          )}

          {/* 标签 */}
          {agent.tags && agent.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {agent.tags.map((tag) => (
                <span
                  key={tag}
                  className="flex items-center gap-1 px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded"
                >
                  <Tag className="w-3 h-3" />
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* 操作按钮 */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelect?.(agent);
          }}
          className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
        >
          <Play className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
