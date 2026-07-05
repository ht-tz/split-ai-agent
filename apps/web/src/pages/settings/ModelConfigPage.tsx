import { useState } from 'react';
import { Cpu, Plus, Edit, Trash2, CheckCircle, XCircle, Loader2, Zap } from 'lucide-react';

interface ModelConfig {
  id: string;
  name: string;
  provider: string;
  model: string;
  apiKey: string;
  isActive: boolean;
  status: 'connected' | 'disconnected' | 'testing';
}

export default function ModelConfigPage() {
  const [models, setModels] = useState<ModelConfig[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingModel, setEditingModel] = useState<ModelConfig | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    provider: '',
    model: '',
    apiKey: '',
  });

  const handleTestConnection = async (modelId: string) => {
    setModels((prev) =>
      prev.map((m) => (m.id === modelId ? { ...m, status: 'testing' } : m))
    );
    // TODO: 测试连接
    setTimeout(() => {
      setModels((prev) =>
        prev.map((m) => (m.id === modelId ? { ...m, status: 'connected' } : m))
      );
    }, 2000);
  };

  const handleToggleActive = (modelId: string) => {
    setModels((prev) =>
      prev.map((m) => (m.id === modelId ? { ...m, isActive: !m.isActive } : m))
    );
  };

  const handleDelete = (modelId: string) => {
    setModels((prev) => prev.filter((m) => m.id !== modelId));
  };

  const handleSubmit = () => {
    if (editingModel) {
      setModels((prev) =>
        prev.map((m) =>
          m.id === editingModel.id
            ? { ...m, ...formData, status: 'disconnected' }
            : m
        )
      );
    } else {
      const newModel: ModelConfig = {
        id: Date.now().toString(),
        ...formData,
        isActive: false,
        status: 'disconnected',
      };
      setModels((prev) => [...prev, newModel]);
    }
    setShowAddModal(false);
    setEditingModel(null);
    setFormData({ name: '', provider: '', model: '', apiKey: '' });
  };

  const handleEdit = (model: ModelConfig) => {
    setEditingModel(model);
    setFormData({
      name: model.name,
      provider: model.provider,
      model: model.model,
      apiKey: model.apiKey,
    });
    setShowAddModal(true);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'testing':
        return <Loader2 className="w-5 h-5 text-primary animate-spin" />;
      default:
        return <XCircle className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Cpu className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">模型配置</h1>
        </div>
        <button
          onClick={() => {
            setEditingModel(null);
            setFormData({ name: '', provider: '', model: '', apiKey: '' });
            setShowAddModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
        >
          <Plus className="w-4 h-4" />
          添加模型
        </button>
      </div>

      {/* Model List */}
      <div className="flex-1 overflow-y-auto">
        {models.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
            <Cpu className="w-16 h-16 mb-4" />
            <p className="text-lg font-medium">暂无模型配置</p>
            <p className="text-sm">添加模型配置开始使用 AI 功能</p>
          </div>
        ) : (
          <div className="space-y-4">
            {models.map((model) => (
              <div
                key={model.id}
                className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(model.status)}
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white">{model.name}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {model.provider} - {model.model}
                        </p>
                      </div>
                    </div>
                    {model.isActive && (
                      <span className="px-2 py-1 text-xs bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full">
                        激活中
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleTestConnection(model.id)}
                      disabled={model.status === 'testing'}
                      className="p-2 text-gray-400 hover:text-primary transition-colors"
                      title="测试连接"
                    >
                      <Zap className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleToggleActive(model.id)}
                      className={`px-3 py-1 text-sm rounded-lg ${
                        model.isActive
                          ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                          : 'bg-primary/10 text-primary'
                      }`}
                    >
                      {model.isActive ? '停用' : '激活'}
                    </button>
                    <button
                      onClick={() => handleEdit(model)}
                      className="p-2 text-gray-400 hover:text-primary transition-colors"
                      title="编辑"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(model.id)}
                      className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {editingModel ? '编辑模型' : '添加模型'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  名称
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
                  placeholder="模型名称"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  提供商
                </label>
                <input
                  type="text"
                  value={formData.provider}
                  onChange={(e) => setFormData({ ...formData, provider: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
                  placeholder="例如：OpenAI, Anthropic"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  模型
                </label>
                <input
                  type="text"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
                  placeholder="例如：gpt-4, claude-3"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  API Key
                </label>
                <input
                  type="password"
                  value={formData.apiKey}
                  onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
                  placeholder="sk-..."
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingModel(null);
                }}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                取消
              </button>
              <button
                onClick={handleSubmit}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
              >
                {editingModel ? '保存' : '添加'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
