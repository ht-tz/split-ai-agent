import { cn } from '@/lib/utils';
import { Brain, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

interface ThoughtPanelProps {
  thoughts: string[];
  className?: string;
}

export function ThoughtPanel({ thoughts, className }: ThoughtPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (thoughts.length === 0) return null;

  return (
    <div
      className={cn(
        'border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden',
        className,
      )}
    >
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Brain className="w-4 h-4 text-purple-500" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            思考过程
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            ({thoughts.length} 步)
          </span>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-gray-500" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-500" />
        )}
      </button>

      {isExpanded && (
        <div className="p-3 space-y-2">
          {thoughts.map((thought, index) => (
            <div
              key={index}
              className="flex gap-2 text-sm text-gray-600 dark:text-gray-300"
            >
              <span className="text-xs text-gray-400 shrink-0 mt-0.5">
                {index + 1}.
              </span>
              <p>{thought}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
