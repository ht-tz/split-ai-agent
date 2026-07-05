import { useState } from 'react';
import { Brain, Search, Play, RotateCcw, ChevronRight, Lightbulb, CheckCircle, Clock } from 'lucide-react';

interface ReasoningStep {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'running' | 'completed';
}

interface ReasoningResult {
  id: string;
  question: string;
  answer: string;
  steps: ReasoningStep[];
  createdAt: string;
}

export default function ReasoningPage() {
  const [activeTab, setActiveTab] = useState<'decompose' | 'reflect'>('decompose');
  const [question, setQuestion] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [results] = useState<ReasoningResult[]>([]);

  const handleStartReasoning = () => {
    if (!question.trim() || isProcessing) return;
    setIsProcessing(true);
    // TODO: 调用推理 API
    setTimeout(() => setIsProcessing(false), 2000);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Brain className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">推理实验</h1>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setActiveTab('decompose')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
            activeTab === 'decompose'
              ? 'bg-primary/10 text-primary'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
        >
          <Lightbulb className="w-4 h-4" />
          问题分解
        </button>
        <button
          onClick={() => setActiveTab('reflect')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
            activeTab === 'reflect'
              ? 'bg-primary/10 text-primary'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
        >
          <RotateCcw className="w-4 h-4" />
          反思推理
        </button>
      </div>

      {/* Input Area */}
      <div className="mb-6 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {activeTab === 'decompose' ? '输入需要分解的问题' : '输入需要反思的问题'}
        </label>
        <div className="flex gap-2">
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={activeTab === 'decompose' ? '例如：如何设计一个高并发系统？' : '例如：这个方案有什么潜在问题？'}
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg resize-none focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-700 dark:text-white"
            rows={3}
          />
          <button
            onClick={handleStartReasoning}
            disabled={!question.trim() || isProcessing}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed self-end"
          >
            {isProcessing ? (
              <Clock className="w-5 h-5 animate-spin" />
            ) : (
              <Play className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto">
        {results.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
            <Brain className="w-16 h-16 mb-4" />
            <p className="text-lg font-medium">暂无推理结果</p>
            <p className="text-sm">输入问题开始推理实验</p>
          </div>
        ) : (
          <div className="space-y-4">
            {results.map((result) => (
              <div
                key={result.id}
                className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
              >
                <div className="mb-3">
                  <h3 className="font-medium text-gray-900 dark:text-white mb-1">{result.question}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{result.createdAt}</p>
                </div>

                {/* Steps */}
                <div className="space-y-2 mb-4">
                  {result.steps.map((step, index) => (
                    <div key={step.id} className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-1">
                        {step.status === 'completed' ? (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        ) : step.status === 'running' ? (
                          <Clock className="w-5 h-5 text-primary animate-spin" />
                        ) : (
                          <div className="w-5 h-5 border-2 border-gray-300 dark:border-gray-600 rounded-full" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          步骤 {index + 1}: {step.title}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{step.description}</p>
                      </div>
                      {index < result.steps.length - 1 && (
                        <ChevronRight className="w-4 h-4 text-gray-400 mt-1" />
                      )}
                    </div>
                  ))}
                </div>

                {/* Answer */}
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">推理结果</p>
                  <p className="text-gray-900 dark:text-white">{result.answer}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
