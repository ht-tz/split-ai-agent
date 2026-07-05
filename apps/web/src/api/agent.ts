import { apiClient } from './client';

export interface Agent {
  id: string;
  name: string;
  description: string | null;
  systemPrompt: string;
  modelId: string | null;
  temperature: number | null;
  maxTokens: number | null;
  tools: string[];
  knowledgeBaseIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateAgentDto {
  name: string;
  description?: string;
  systemPrompt: string;
  modelId?: string;
  temperature?: number;
  maxTokens?: number;
  tools?: string[];
  knowledgeBaseIds?: string[];
}

export interface UpdateAgentDto {
  name?: string;
  description?: string;
  systemPrompt?: string;
  modelId?: string;
  temperature?: number;
  maxTokens?: number;
  tools?: string[];
  knowledgeBaseIds?: string[];
}

export const agentApi = {
  list: async (params?: { page?: number; limit?: number }): Promise<{ data: Agent[]; total: number }> => {
    const response = await apiClient.get('/agents', { params });
    return response.data.data;
  },

  get: async (id: string): Promise<Agent> => {
    const response = await apiClient.get(`/agents/${id}`);
    return response.data.data;
  },

  create: async (data: CreateAgentDto): Promise<Agent> => {
    const response = await apiClient.post('/agents', data);
    return response.data.data;
  },

  update: async (id: string, data: UpdateAgentDto): Promise<Agent> => {
    const response = await apiClient.patch(`/agents/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/agents/${id}`);
  },
};
