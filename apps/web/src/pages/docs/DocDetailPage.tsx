import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Tag, FileText, ChevronRight } from 'lucide-react';

interface TocItem {
  id: string;
  title: string;
  level: number;
}

interface RelatedDoc {
  id: string;
  title: string;
  category: string;
}

export default function DocDetailPage() {
  const { docId } = useParams();
  const [activeTocId, setActiveTocId] = useState<string | null>(null);

  // 模拟数据
  const doc = {
    id: docId || '',
    title: '文档标题',
    category: '教程',
    updatedAt: '2024-01-15',
    content: '# 文档标题\n\n这是文档内容...',
  };

  const toc: TocItem[] = [
    { id: 'section-1', title: '概述', level: 1 },
    { id: 'section-2', title: '安装', level: 1 },
    { id: 'section-3', title: '基本使用', level: 1 },
    { id: 'section-4', title: '配置选项', level: 2 },
    { id: 'section-5', title: '高级功能', level: 1 },
  ];

  const relatedDocs: RelatedDoc[] = [
    { id: '1', title: '相关文档 1', category: '教程' },
    { id: '2', title: '相关文档 2', category: 'API' },
  ];

  return (
    <div className="flex gap-6 h-[calc(100vh-8rem)]">
      {/* Sidebar - TOC */}
      <div className="w-64 flex-shrink-0 overflow-y-auto">
        <div className="mb-4">
          <Link
            to="/docs"
            className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            返回文档列表
          </Link>
        </div>

        <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
          <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">目录</h3>
          <nav className="space-y-1">
            {toc.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTocId(item.id)}
                className={`w-full text-left px-2 py-1 rounded text-sm ${
                  item.level === 2 ? 'pl-4' : ''
                } ${
                  activeTocId === item.id
                    ? 'bg-primary/10 text-primary'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                {item.title}
              </button>
            ))}
          </nav>
        </div>

        {/* Related Docs */}
        <div className="mt-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
          <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">相关文档</h3>
          <div className="space-y-2">
            {relatedDocs.map((related) => (
              <Link
                key={related.id}
                to={`/docs/${related.id}`}
                className="flex items-center gap-2 p-2 rounded text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <FileText className="w-4 h-4" />
                <span className="flex-1 truncate">{related.title}</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-6 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
          {/* Header */}
          <div className="mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{doc.title}</h1>
            <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-1">
                <Tag className="w-4 h-4" />
                {doc.category}
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {doc.updatedAt}
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="prose dark:prose-invert max-w-none">
            <div className="whitespace-pre-wrap text-gray-900 dark:text-white">
              {doc.content}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
