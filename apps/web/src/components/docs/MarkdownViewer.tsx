import { cn } from '@/lib/utils';
import { FileText } from 'lucide-react';

interface MarkdownViewerProps {
  content: string;
  className?: string;
}

export function MarkdownViewer({ content, className }: MarkdownViewerProps) {
  if (!content) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-400">
        <FileText className="w-16 h-16 mb-4" />
        <p className="text-lg font-medium">暂无内容</p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'prose prose-gray dark:prose-invert max-w-none',
        'prose-headings:text-gray-900 dark:prose-headings:text-white',
        'prose-p:text-gray-700 dark:prose-p:text-gray-300',
        'prose-code:text-primary prose-code:bg-gray-100 dark:prose-code:bg-gray-800 prose-code:px-1 prose-code:py-0.5 prose-code:rounded',
        'prose-pre:bg-gray-900 dark:prose-pre:bg-gray-950',
        'prose-a:text-primary hover:prose-a:underline',
        className,
      )}
    >
      {/* 简单的 Markdown 渲染，生产环境建议使用 react-markdown */}
      <div dangerouslySetInnerHTML={{ __html: content }} />
    </div>
  );
}
