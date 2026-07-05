import { cn } from '@/lib/utils';
import { Progress, CheckCircle, Circle, Loader2, XCircle } from 'lucide-react';

interface ProgressStep {
  id: string;
  label: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
}

interface ProgressPanelProps {
  steps: ProgressStep[];
  className?: string;
}

const statusConfig = {
  pending: {
    icon: Circle,
    textClass: 'text-gray-500',
    progressClass: 'bg-gray-200 dark:bg-gray-700',
  },
  running: {
    icon: Loader2,
    textClass: 'text-blue-600',
    progressClass: 'bg-blue-500',
  },
  completed: {
    icon: CheckCircle,
    textClass: 'text-green-600',
    progressClass: 'bg-green-500',
  },
  failed: {
    icon: XCircle,
    textClass: 'text-red-600',
    progressClass: 'bg-red-500',
  },
};

export function ProgressPanel({ steps, className }: ProgressPanelProps) {
  const completedCount = steps.filter((s) => s.status === 'completed').length;
  const progress = (completedCount / steps.length) * 100;

  return (
    <div
      className={cn(
        'p-4 border border-gray-200 dark:border-gray-700 rounded-lg',
        className,
      )}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-900 dark:text-white">
          执行进度
        </h3>
        <span className="text-sm text-gray-500">
          {completedCount}/{steps.length}
        </span>
      </div>

      {/* 进度条 */}
      <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full mb-4">
        <div
          className="h-2 bg-primary rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* 步骤列表 */}
      <div className="space-y-3">
        {steps.map((step) => {
          const config = statusConfig[step.status];
          const Icon = config.icon;

          return (
            <div key={step.id} className="flex items-center gap-2">
              <Icon
                className={cn(
                  'w-4 h-4 shrink-0',
                  config.textClass,
                  step.status === 'running' && 'animate-spin',
                )}
              />
              <span
                className={cn(
                  'text-sm',
                  step.status === 'completed'
                    ? 'text-gray-500 line-through'
                    : 'text-gray-700 dark:text-gray-300',
                )}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
