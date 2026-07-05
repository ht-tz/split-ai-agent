import { cn, formatDate } from '@/lib/utils';
import {
  CheckCircle,
  Circle,
  Loader2,
  XCircle,
  Clock,
} from 'lucide-react';

interface StepEvent {
  id: string;
  label: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  timestamp?: number;
  agentName?: string;
}

interface StepTimelineProps {
  events: StepEvent[];
  className?: string;
}

const statusConfig = {
  pending: {
    icon: Circle,
    dotClass: 'bg-gray-300',
    textClass: 'text-gray-500',
  },
  running: {
    icon: Loader2,
    dotClass: 'bg-blue-500',
    textClass: 'text-blue-600',
  },
  completed: {
    icon: CheckCircle,
    dotClass: 'bg-green-500',
    textClass: 'text-green-600',
  },
  failed: {
    icon: XCircle,
    dotClass: 'bg-red-500',
    textClass: 'text-red-600',
  },
};

export function StepTimeline({ events, className }: StepTimelineProps) {
  if (events.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        <Clock className="w-12 h-12 mx-auto mb-2" />
        <p>暂无执行记录</p>
      </div>
    );
  }

  return (
    <div className={cn('relative', className)}>
      {/* 时间线 */}
      <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-200 dark:bg-gray-700" />

      <div className="space-y-4">
        {events.map((event) => {
          const config = statusConfig[event.status];

          return (
            <div key={event.id} className="relative flex gap-4 pl-10">
              {/* 节点 */}
              <div
                className={cn(
                  'absolute left-3 w-3 h-3 rounded-full border-2 border-white dark:border-gray-800',
                  config.dotClass,
                )}
              />

              {/* 内容 */}
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'text-sm font-medium',
                      config.textClass,
                    )}
                  >
                    {event.label}
                  </span>
                  {event.agentName && (
                    <span className="px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded">
                      {event.agentName}
                    </span>
                  )}
                </div>

                {event.timestamp && (
                  <p className="text-xs text-gray-500 mt-1">
                    {formatDate(event.timestamp)}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
