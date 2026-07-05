import { apiClient } from './client';

export interface Experience {
  id: string;
  agentId: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  score: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateExperienceDto {
  agentId: string;
  title: string;
  content: string;
  category?: string;
  tags?: string[];
}

export interface UpdateExperienceDto {
  title?: string;
  content?: string;
  category?: string;
  tags?: string[];
}

export interface SearchExperienceDto {
  query: string;
  agentId: string;
  category?: string;
  topK?: number;
}

export const experienceApi = {
  list: async (params?: { agentId?: string; category?: string; page?: number; limit?: number }): Promise<{ data: Experience[]; total: number }> => {
    const response = await apiClient.get('/experiences', { params });
    return response.data.data;
  },

  get: async (id: string): Promise<Experience> => {
    const response = await apiClient.get(`/experiences/${id}`);
    return response.data.data;
  },

  create: async (data: CreateExperienceDto): Promise<Experience> => {
    const response = await apiClient.post('/experiences', data);
    return response.data.data;
  },

  update: async (id: string, data: UpdateExperienceDto): Promise<Experience> => {
    const response = await apiClient.patch(`/experiences/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/experiences/${id}`);
  },

  search: async (data: SearchExperienceDto): Promise<Experience[]> => {
    const response = await apiClient.post('/experiences/search', data);
    return response.data.data;
  },
};
