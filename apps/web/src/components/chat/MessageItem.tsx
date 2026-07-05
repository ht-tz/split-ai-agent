import type { Message } from '@ai/shared';
import { cn, formatDate } from '@/lib/utils';
import { User, Bot, Settings } from 'lucide-react';
import { ToolCallCard } from '@/components/agent/ToolCallCard';
import { PlanTodo } from '@/components/agent/PlanTodo';

interface MessageItemProps {
  message: Message;
  className?: string;
}

const roleConfig = {
  user: {
    icon: User,
    label: '用户',
    bgClass: 'bg-primary/10',
    textClass: 'text-primary',
    alignClass: 'flex-row-reverse',
  },
  assistant: {
    icon: Bot,
    label: '助手',
    bgClass: 'bg-gray-100 dark:bg-gray-800',
    textClass: 'text-gray-900 dark:text-white',
    alignClass: 'flex-row',
  },
  system: {
    icon: Settings,
    label: '系统',
    bgClass: 'bg-yellow-50 dark:bg-yellow-900/20',
    textClass: 'text-yellow-700 dark:text-yellow-300',
    alignClass: 'flex-row',
  },
  tool: {
    icon: Settings,
    label: '工具',
    bgClass: 'bg-blue-50 dark:bg-blue-900/20',
    textClass: 'text-blue-700 dark:text-blue-300',
    alignClass: 'flex-row',
  },
};

export function MessageItem({ message, className }: MessageItemProps) {
  const config = roleConfig[message.role];
  const Icon = config.icon;

  return (
    <div className={cn('flex gap-3', config.alignClass, className)}>
      {/* 头像 */}
      <div
        className={cn(
          'w-8 h-8 rounded-full flex items-center justify-center shrink-0',
          config.bgClass,
        )}
      >
        <Icon className={cn('w-4 h-4', config.textClass)} />
      </div>

      {/* 内容 */}
      <div className={cn('flex-1 max-w-[80%]')}>
        {/* 角色和时间 */}
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
            {config.label}
          </span>
          <span className="text-xs text-gray-400 dark:text-gray-500">
            {formatDate(message.createdAt)}
          </span>
        </div>

        {/* 消息内容 */}
        <div
          className={cn(
            'px-4 py-2 rounded-lg',
            message.role === 'user'
              ? 'bg-primary text-white rounded-tr-none'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-tl-none',
          )}
        >
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>

        {/* 思考过程 */}
        {message.thoughts && message.thoughts.length > 0 && (
          <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
              思考过程
            </p>
            {message.thoughts.map((thought, index) => (
              <p
                key={index}
                className="text-sm text-gray-600 dark:text-gray-300 mb-1"
              >
                {thought}
              </p>
            ))}
          </div>
        )}

        {/* 计划清单 */}
        {message.plans && message.plans.length > 0 && (
          <div className="mt-2">
            <PlanTodo items={message.plans} />
          </div>
        )}

        {/* 工具调用 */}
        {message.toolCalls && message.toolCalls.length > 0 && (
          <div className="mt-2 space-y-2">
            {message.toolCalls.map((toolCall) => (
              <ToolCallCard key={toolCall.id} toolCall={toolCall} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
