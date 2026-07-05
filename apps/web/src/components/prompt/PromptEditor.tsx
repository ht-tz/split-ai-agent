import { useState } from 'react';
import type { PromptTemplate } from '@ai/shared';
import { cn } from '@/lib/utils';
import { Save, X } from 'lucide-react';

interface PromptEditorProps {
  prompt?: PromptTemplate | null;
  onSave?: (data: { name: string; description?: string; content: string }) => void;
  onCancel?: () => void;
  className?: string;
}

export function PromptEditor({
  prompt,
  onSave,
  onCancel,
  className,
}: PromptEditorProps) {
  const [name, setName] = useState(prompt?.name || '');
  const [description, setDescription] = useState(prompt?.description || '');
  const [content, setContent] = useState(prompt?.content || '');

  const handleSave = () => {
    if (!name.trim() || !content.trim()) return;
    onSave?.({ name: name.trim(), description: description.trim() || undefined, content: content.trim() });
  };

  // 提取变量
  const variables = content.match(/\{\{(\w+)\}\}/g)?.map((v) => v.slice(2, -2)) || [];
  const uniqueVariables = [...new Set(variables)];

  return (
    <div className={cn('space-y-4', className)}>
      {/* 名称 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          模板名称 *
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="输入模板名称"
          className={cn(
            'w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg',
            'bg-white dark:bg-gray-800 text-gray-900 dark:text-white',
            'focus:ring-2 focus:ring-primary focus:border-transparent',
          )}
        />
      </div>

      {/* 描述 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          描述
        </label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="输入模板描述（可选）"
          className={cn(
            'w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg',
            'bg-white dark:bg-gray-800 text-gray-900 dark:text-white',
            'focus:ring-2 focus:ring-primary focus:border-transparent',
          )}
        />
      </div>

      {/* 内容 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          提示词内容 *
        </label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="输入提示词内容，使用 {'{{变量名}}'} 定义变量"
          rows={10}
          className={cn(
            'w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg',
            'bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-mono text-sm',
            'focus:ring-2 focus:ring-primary focus:border-transparent',
          )}
        />
      </div>

      {/* 变量列表 */}
      {uniqueVariables.length > 0 && (
        <div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            检测到的变量
          </p>
          <div className="flex flex-wrap gap-2">
            {uniqueVariables.map((variable) => (
              <span
                key={variable}
                className="px-2 py-1 text-xs bg-primary/10 text-primary rounded"
              >
                {`{{${variable}}}`}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 操作按钮 */}
      <div className="flex justify-end gap-2">
        {onCancel && (
          <button
            onClick={onCancel}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <X className="w-4 h-4" />
            取消
          </button>
        )}
        <button
          onClick={handleSave}
          disabled={!name.trim() || !content.trim()}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Save className="w-4 h-4" />
          保存
        </button>
      </div>
    </div>
  );
}
