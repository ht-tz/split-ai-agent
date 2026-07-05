import type { PlanItem } from '@ai/shared';
import { cn } from '@/lib/utils';
import { CheckCircle, Circle, Loader2 } from 'lucide-react';

interface PlanTodoProps {
  items: PlanItem[];
  className?: string;
}

const statusConfig = {
  pending: {
    icon: Circle,
    textClass: 'text-gray-500 dark:text-gray-400',
    bgClass: 'bg-gray-50 dark:bg-gray-900',
  },
  running: {
    icon: Loader2,
    textClass: 'text-blue-600 dark:text-blue-400',
    bgClass: 'bg-blue-50 dark:bg-blue-900/20',
  },
  done: {
    icon: CheckCircle,
    textClass: 'text-green-600 dark:text-green-400',
    bgClass: 'bg-green-50 dark:bg-green-900/20',
  },
};

export function PlanTodo({ items, className }: PlanTodoProps) {
  return (
    <div
      className={cn(
        'p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700',
        className,
      )}
    >
      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
        计划清单
      </p>
      <ul className="space-y-2">
        {items.map((item) => {
          const config = statusConfig[item.status];
          const Icon = config.icon;

          return (
            <li key={item.id} className="flex items-center gap-2">
              <Icon
                className={cn(
                  'w-4 h-4 shrink-0',
                  config.textClass,
                  item.status === 'running' && 'animate-spin',
                )}
              />
              <span
                className={cn(
                  'text-sm',
                  config.textClass,
                  item.status === 'done' && 'line-through',
                )}
              >
                {item.title}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
