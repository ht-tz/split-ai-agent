import { cn } from '@/lib/utils';
import { Star, RotateCcw } from 'lucide-react';

interface Reflection {
  score: number;
  critique: string;
  revise: boolean;
}

interface ReflectionScoreProps {
  reflection: Reflection;
  className?: string;
}

export function ReflectionScore({ reflection, className }: ReflectionScoreProps) {
  const { score, critique, revise } = reflection;

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-500';
    if (score >= 6) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getScoreBg = (score: number) => {
    if (score >= 8) return 'bg-green-50 dark:bg-green-900/20';
    if (score >= 6) return 'bg-yellow-50 dark:bg-yellow-900/20';
    return 'bg-red-50 dark:bg-red-900/20';
  };

  return (
    <div
      className={cn(
        'border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden',
        className,
      )}
    >
      <div
        className={cn(
          'flex items-center gap-2 px-3 py-2',
          getScoreBg(score),
        )}
      >
        <Star className={cn('w-4 h-4', getScoreColor(score))} />
        <span className="text-sm font-medium text-gray-900 dark:text-white">
          反思评分
        </span>
        <span className={cn('text-lg font-bold', getScoreColor(score))}>
          {score}/10
        </span>

        {revise && (
          <span className="flex items-center gap-1 ml-auto text-xs text-orange-500">
            <RotateCcw className="w-3 h-3" />
            需要修订
          </span>
        )}
      </div>

      <div className="p-3">
        <p className="text-sm text-gray-600 dark:text-gray-300">{critique}</p>
      </div>
    </div>
  );
}
