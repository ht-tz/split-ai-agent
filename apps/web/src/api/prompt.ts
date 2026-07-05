import { apiClient } from './client';

export interface Prompt {
  id: string;
  name: string;
  content: string;
  description: string | null;
  category: string;
  variables: string[];
  currentVersion: number;
  createdAt: string;
  updatedAt: string;
}

export interface PromptVersion {
  id: string;
  promptId: string;
  version: number;
  content: string;
  changelog: string | null;
  createdAt: string;
}

export interface CreatePromptDto {
  name: string;
  content: string;
  description?: string;
  category?: string;
  variables?: string[];
}

export interface UpdatePromptDto {
  name?: string;
  content?: string;
  description?: string;
  category?: string;
  variables?: string[];
}

export interface PlaygroundDto {
  promptId: string;
  variables?: Record<string, string>;
  modelId?: string;
  stream?: boolean;
}

export const promptApi = {
  list: async (params?: { category?: string; page?: number; limit?: number }): Promise<{ data: Prompt[]; total: number }> => {
    const response = await apiClient.get('/prompts', { params });
    return response.data.data;
  },

  get: async (id: string): Promise<Prompt> => {
    const response = await apiClient.get(`/prompts/${id}`);
    return response.data.data;
  },

  create: async (data: CreatePromptDto): Promise<Prompt> => {
    const response = await apiClient.post('/prompts', data);
    return response.data.data;
  },

  update: async (id: string, data: UpdatePromptDto): Promise<Prompt> => {
    const response = await apiClient.patch(`/prompts/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/prompts/${id}`);
  },

  getVersions: async (id: string): Promise<PromptVersion[]> => {
    const response = await apiClient.get(`/prompts/${id}/versions`);
    return response.data.data;
  },

  getVersion: async (id: string, version: number): Promise<PromptVersion> => {
    const response = await apiClient.get(`/prompts/${id}/versions/${version}`);
    return response.data.data;
  },

  playground: async (data: PlaygroundDto): Promise<unknown> => {
    const response = await apiClient.post('/prompts/playground', data);
    return response.data.data;
  },
};
