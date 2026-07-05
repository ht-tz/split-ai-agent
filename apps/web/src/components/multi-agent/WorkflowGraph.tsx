import { cn } from '@/lib/utils';
import { GitBranch, ArrowRight } from 'lucide-react';

interface WorkflowNode {
  id: string;
  label: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
}

interface WorkflowEdge {
  from: string;
  to: string;
}

interface WorkflowGraphProps {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  className?: string;
}

const statusConfig = {
  pending: 'bg-gray-100 dark:bg-gray-800 text-gray-500 border-gray-300 dark:border-gray-600',
  running: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 border-blue-300 dark:border-blue-600',
  completed: 'bg-green-50 dark:bg-green-900/20 text-green-600 border-green-300 dark:border-green-600',
  failed: 'bg-red-50 dark:bg-red-900/20 text-red-600 border-red-300 dark:border-red-600',
};

export function WorkflowGraph({ nodes, edges: _edges, className }: WorkflowGraphProps) {
  return (
    <div className={cn('p-4', className)}>
      <div className="flex items-center gap-2 mb-4">
        <GitBranch className="w-5 h-5 text-primary" />
        <h3 className="text-sm font-medium text-gray-900 dark:text-white">
          工作流图
        </h3>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-4">
        {nodes.map((node, index) => (
          <div key={node.id} className="flex items-center">
            <div
              className={cn(
                'px-4 py-2 border rounded-lg',
                statusConfig[node.status],
              )}
            >
              <p className="text-sm font-medium whitespace-nowrap">
                {node.label}
              </p>
            </div>

            {index < nodes.length - 1 && (
              <ArrowRight className="w-4 h-4 text-gray-400 mx-2" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
