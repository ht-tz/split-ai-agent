import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Variable } from 'lucide-react';

interface VariableFormProps {
  variables: string[];
  values?: Record<string, string>;
  onSubmit?: (values: Record<string, string>) => void;
  className?: string;
}

export function VariableForm({
  variables,
  values: initialValues,
  onSubmit,
  className,
}: VariableFormProps) {
  const [values, setValues] = useState<Record<string, string>>(
    initialValues || Object.fromEntries(variables.map((v) => [v, ''])),
  );

  const handleChange = (variable: string, value: string) => {
    setValues((prev) => ({ ...prev, [variable]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit?.(values);
  };

  if (variables.length === 0) {
    return (
      <div className="text-center py-4 text-gray-500 dark:text-gray-400">
        此模板没有变量
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={cn('space-y-4', className)}>
      <div className="flex items-center gap-2 mb-2">
        <Variable className="w-4 h-4 text-primary" />
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          填写变量
        </span>
      </div>

      {variables.map((variable) => (
        <div key={variable}>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {variable}
          </label>
          <input
            type="text"
            value={values[variable] || ''}
            onChange={(e) => handleChange(variable, e.target.value)}
            placeholder={`输入 ${variable} 的值`}
            className={cn(
              'w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg',
              'bg-white dark:bg-gray-800 text-gray-900 dark:text-white',
              'focus:ring-2 focus:ring-primary focus:border-transparent',
            )}
          />
        </div>
      ))}

      <button
        type="submit"
        className="w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
      >
        提交
      </button>
    </form>
  );
}
