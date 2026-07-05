import { apiClient } from './client';

export interface Tool {
  id: string;
  name: string;
  description: string | null;
  type: string;
  config: Record<string, unknown>;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateToolDto {
  name: string;
  description?: string;
  type: string;
  config?: Record<string, unknown>;
}

export interface UpdateToolDto {
  name?: string;
  description?: string;
  type?: string;
  config?: Record<string, unknown>;
  enabled?: boolean;
}

export interface ExecuteToolDto {
  toolId: string;
  input: Record<string, unknown>;
}

export const toolApi = {
  list: async (params?: { page?: number; limit?: number; type?: string }): Promise<{ data: Tool[]; total: number }> => {
    const response = await apiClient.get('/tools', { params });
    return response.data.data;
  },

  get: async (id: string): Promise<Tool> => {
    const response = await apiClient.get(`/tools/${id}`);
    return response.data.data;
  },

  create: async (data: CreateToolDto): Promise<Tool> => {
    const response = await apiClient.post('/tools', data);
    return response.data.data;
  },

  update: async (id: string, data: UpdateToolDto): Promise<Tool> => {
    const response = await apiClient.patch(`/tools/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/tools/${id}`);
  },

  execute: async (data: ExecuteToolDto): Promise<unknown> => {
    const response = await apiClient.post('/tools/execute', data);
    return response.data.data;
  },
};
