import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Search, X } from 'lucide-react';

interface SearchResult {
  id: string;
  content: string;
  score: number;
  metadata?: Record<string, unknown>;
}

interface SearchPanelProps {
  onSearch?: (query: string) => void;
  results?: SearchResult[];
  isLoading?: boolean;
  className?: string;
}

export function SearchPanel({
  onSearch,
  results,
  isLoading,
  className,
}: SearchPanelProps) {
  const [query, setQuery] = useState('');

  const handleSearch = () => {
    if (query.trim()) {
      onSearch?.(query.trim());
    }
  };

  const handleClear = () => {
    setQuery('');
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* 搜索输入 */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="搜索知识库..."
            className={cn(
              'w-full pl-10 pr-10 py-2 border border-gray-300 dark:border-gray-600 rounded-lg',
              'bg-white dark:bg-gray-800 text-gray-900 dark:text-white',
              'focus:ring-2 focus:ring-primary focus:border-transparent',
            )}
          />
          {query && (
            <button
              onClick={handleClear}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          onClick={handleSearch}
          disabled={!query.trim() || isLoading}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? '搜索中...' : '搜索'}
        </button>
      </div>

      {/* 搜索结果 */}
      {results && (
        <div className="space-y-2">
          {results.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
              未找到相关结果
            </p>
          ) : (
            results.map((result) => (
              <div
                key={result.id}
                className="p-3 border border-gray-200 dark:border-gray-700 rounded-lg"
              >
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {result.content}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs text-gray-500">
                    相关度: {(result.score * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
