import { useState } from 'react';
import { GitBranch, Play, RotateCcw, CheckCircle, XCircle, Clock, Wrench, ArrowRight } from 'lucide-react';

interface NodeExecution {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'success' | 'error';
  duration?: number;
  input?: string;
  output?: string;
}

interface ToolCall {
  id: string;
  toolName: string;
  input: string;
  output: string;
  status: 'success' | 'error';
  timestamp: string;
}

interface ExecutionRecord {
  id: string;
  graphName: string;
  status: 'running' | 'success' | 'error';
  startedAt: string;
  nodes: NodeExecution[];
  toolCalls: ToolCall[];
}

export default function LangChainPage() {
  const [activeTab, setActiveTab] = useState<'graph' | 'tools'>('graph');
  const [isRunning, setIsRunning] = useState(false);
  const [executions] = useState<ExecutionRecord[]>([]);

  const handleRun = () => {
    setIsRunning(true);
    // TODO: 执行 LangChain 图
    setTimeout(() => setIsRunning(false), 2000);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'running':
        return <Clock className="w-5 h-5 text-primary animate-spin" />;
      default:
        return <div className="w-5 h-5 border-2 border-gray-300 dark:border-gray-600 rounded-full" />;
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <GitBranch className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">LangChain 可视化</h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {}}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <RotateCcw className="w-4 h-4" />
            重置
          </button>
          <button
            onClick={handleRun}
            disabled={isRunning}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50"
          >
            <Play className="w-4 h-4" />
            {isRunning ? '执行中...' : '执行'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setActiveTab('graph')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
            activeTab === 'graph'
              ? 'bg-primary/10 text-primary'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
        >
          <GitBranch className="w-4 h-4" />
          图执行
        </button>
        <button
          onClick={() => setActiveTab('tools')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
            activeTab === 'tools'
              ? 'bg-primary/10 text-primary'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
        >
          <Wrench className="w-4 h-4" />
          工具调用
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'graph' && (
          <div>
            {executions.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                <GitBranch className="w-16 h-16 mb-4" />
                <p className="text-lg font-medium">暂无执行记录</p>
                <p className="text-sm">点击执行按钮开始运行 LangChain 图</p>
              </div>
            ) : (
              <div className="space-y-6">
                {executions.map((execution) => (
                  <div
                    key={execution.id}
                    className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white">{execution.graphName}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{execution.startedAt}</p>
                      </div>
                      {getStatusIcon(execution.status)}
                    </div>

                    {/* Nodes */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {execution.nodes.map((node, index) => (
                        <div key={node.id} className="flex items-center gap-2">
                          <div
                            className={`px-3 py-2 rounded-lg border ${
                              node.status === 'success'
                                ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20'
                                : node.status === 'error'
                                ? 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20'
                                : node.status === 'running'
                                ? 'border-primary/20 bg-primary/5'
                                : 'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              {getStatusIcon(node.status)}
                              <span className="text-sm font-medium text-gray-900 dark:text-white">
                                {node.name}
                              </span>
                            </div>
                            {node.duration && (
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                {node.duration}ms
                              </p>
                            )}
                          </div>
                          {index < execution.nodes.length - 1 && (
                            <ArrowRight className="w-4 h-4 text-gray-400" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'tools' && (
          <div>
            {executions.length === 0 || executions[0]?.toolCalls.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                <Wrench className="w-16 h-16 mb-4" />
                <p className="text-lg font-medium">暂无工具调用</p>
                <p className="text-sm">执行图后将显示工具调用记录</p>
              </div>
            ) : (
              <div className="space-y-4">
                {executions.flatMap((exec) =>
                  exec.toolCalls.map((call) => (
                    <div
                      key={call.id}
                      className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Wrench className="w-5 h-5 text-primary" />
                          <span className="font-medium text-gray-900 dark:text-white">{call.toolName}</span>
                        </div>
                        {getStatusIcon(call.status)}
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">输入</p>
                          <pre className="text-sm bg-gray-50 dark:bg-gray-700 p-2 rounded overflow-x-auto">
                            {call.input}
                          </pre>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">输出</p>
                          <pre className="text-sm bg-gray-50 dark:bg-gray-700 p-2 rounded overflow-x-auto">
                            {call.output}
                          </pre>
                        </div>
                      </div>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">{call.timestamp}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
