import type { ToolCallRecord } from '@ai/shared';
import { cn } from '@/lib/utils';
import { Wrench, CheckCircle, XCircle, Loader2, Clock } from 'lucide-react';
import { useState } from 'react';

interface ToolCallCardProps {
  toolCall: ToolCallRecord;
  className?: string;
}

const statusConfig = {
  pending: {
    icon: Clock,
    textClass: 'text-gray-500',
    bgClass: 'bg-gray-50 dark:bg-gray-900',
    label: '等待中',
  },
  running: {
    icon: Loader2,
    textClass: 'text-blue-600',
    bgClass: 'bg-blue-50 dark:bg-blue-900/20',
    label: '运行中',
  },
  success: {
    icon: CheckCircle,
    textClass: 'text-green-600',
    bgClass: 'bg-green-50 dark:bg-green-900/20',
    label: '成功',
  },
  error: {
    icon: XCircle,
    textClass: 'text-red-600',
    bgClass: 'bg-red-50 dark:bg-red-900/20',
    label: '失败',
  },
};

export function ToolCallCard({ toolCall, className }: ToolCallCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const config = statusConfig[toolCall.status];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        'border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden',
        className,
      )}
    >
      <div
        className={cn('flex items-center gap-2 px-3 py-2', config.bgClass)}
      >
        <Icon
          className={cn(
            'w-4 h-4 shrink-0',
            config.textClass,
            toolCall.status === 'running' && 'animate-spin',
          )}
        />
        <Wrench className="w-4 h-4 text-gray-500" />
        <span className="text-sm font-medium text-gray-900 dark:text-white">
          {toolCall.name}
        </span>
        <span className={cn('text-xs', config.textClass)}>{config.label}</span>

        {toolCall.durationMs && (
          <span className="text-xs text-gray-500 ml-auto">
            {toolCall.durationMs}ms
          </span>
        )}

        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-xs text-primary hover:underline ml-2"
        >
          {showDetails ? '收起' : '详情'}
        </button>
      </div>

      {showDetails && (
        <div className="p-3 border-t border-gray-200 dark:border-gray-700">
          {/* 参数 */}
          <div className="mb-2">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
              参数
            </p>
            <pre className="text-xs text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 p-2 rounded overflow-x-auto">
              {JSON.stringify(toolCall.args, null, 2)}
            </pre>
          </div>

          {/* 结果 */}
          {toolCall.result !== undefined && (
            <div className="mb-2">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                结果
              </p>
              <pre className="text-xs text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 p-2 rounded overflow-x-auto">
                {JSON.stringify(toolCall.result, null, 2)}
              </pre>
            </div>
          )}

          {/* 错误 */}
          {toolCall.error && (
            <div>
              <p className="text-xs font-medium text-red-500 mb-1">错误</p>
              <p className="text-xs text-red-600 dark:text-red-400">
                {toolCall.error}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
