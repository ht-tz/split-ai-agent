import { apiClient } from './client';

export interface Memory {
  id: string;
  agentId: string;
  content: string;
  type: 'short_term' | 'long_term' | 'episodic';
  metadata: Record<string, unknown>;
  score: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMemoryDto {
  agentId: string;
  content: string;
  type?: 'short_term' | 'long_term' | 'episodic';
  metadata?: Record<string, unknown>;
}

export interface UpdateMemoryDto {
  content?: string;
  type?: 'short_term' | 'long_term' | 'episodic';
  metadata?: Record<string, unknown>;
}

export interface SearchMemoryDto {
  query: string;
  agentId: string;
  type?: 'short_term' | 'long_term' | 'episodic';
  topK?: number;
}

export interface InjectMemoryDto {
  agentId: string;
  sessionId: string;
  query: string;
  maxMemories?: number;
}

export const memoryApi = {
  list: async (params?: { agentId?: string; type?: string; page?: number; limit?: number }): Promise<{ data: Memory[]; total: number }> => {
    const response = await apiClient.get('/memories', { params });
    return response.data.data;
  },

  get: async (id: string): Promise<Memory> => {
    const response = await apiClient.get(`/memories/${id}`);
    return response.data.data;
  },

  create: async (data: CreateMemoryDto): Promise<Memory> => {
    const response = await apiClient.post('/memories', data);
    return response.data.data;
  },

  update: async (id: string, data: UpdateMemoryDto): Promise<Memory> => {
    const response = await apiClient.patch(`/memories/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/memories/${id}`);
  },

  search: async (data: SearchMemoryDto): Promise<Memory[]> => {
    const response = await apiClient.post('/memories/search', data);
    return response.data.data;
  },

  inject: async (data: InjectMemoryDto): Promise<{ injected: Memory[] }> => {
    const response = await apiClient.post('/memories/inject', data);
    return response.data.data;
  },
};
