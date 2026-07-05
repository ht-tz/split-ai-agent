import { apiClient } from './client';

export interface ModelConfig {
  id: string;
  name: string;
  provider: string;
  model: string;
  apiKey: string;
  baseUrl: string | null;
  temperature: number;
  maxTokens: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateModelConfigDto {
  name: string;
  provider: string;
  model: string;
  apiKey: string;
  baseUrl?: string;
  temperature?: number;
  maxTokens?: number;
}

export interface UpdateModelConfigDto {
  name?: string;
  provider?: string;
  model?: string;
  apiKey?: string;
  baseUrl?: string;
  temperature?: number;
  maxTokens?: number;
}

export const modelConfigApi = {
  list: async (params?: { provider?: string; page?: number; limit?: number }): Promise<{ data: ModelConfig[]; total: number }> => {
    const response = await apiClient.get('/model-configs', { params });
    return response.data.data;
  },

  get: async (id: string): Promise<ModelConfig> => {
    const response = await apiClient.get(`/model-configs/${id}`);
    return response.data.data;
  },

  create: async (data: CreateModelConfigDto): Promise<ModelConfig> => {
    const response = await apiClient.post('/model-configs', data);
    return response.data.data;
  },

  update: async (id: string, data: UpdateModelConfigDto): Promise<ModelConfig> => {
    const response = await apiClient.patch(`/model-configs/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/model-configs/${id}`);
  },

  activate: async (id: string): Promise<ModelConfig> => {
    const response = await apiClient.post(`/model-configs/${id}/activate`);
    return response.data.data;
  },

  test: async (id: string): Promise<{ success: boolean; latency: number; error?: string }> => {
    const response = await apiClient.post(`/model-configs/${id}/test`);
    return response.data.data;
  },
};
