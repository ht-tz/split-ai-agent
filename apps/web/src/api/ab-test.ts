import { apiClient } from './client';

export interface ABTest {
  id: string;
  name: string;
  description: string | null;
  agentIdA: string;
  agentIdB: string;
  metric: string;
  status: 'draft' | 'running' | 'completed';
  sampleSize: number;
  results: ABTestResults | null;
  createdAt: string;
  updatedAt: string;
}

export interface ABTestResults {
  agentA: { winRate: number; avgScore: number; samples: number };
  agentB: { winRate: number; avgScore: number; samples: number };
  pValue: number;
  significant: boolean;
  winner: 'A' | 'B' | 'tie';
}

export interface CreateABTestDto {
  name: string;
  description?: string;
  agentIdA: string;
  agentIdB: string;
  metric?: string;
  sampleSize?: number;
}

export const abTestApi = {
  list: async (params?: { agentId?: string; status?: string; page?: number; limit?: number }): Promise<{ data: ABTest[]; total: number }> => {
    const response = await apiClient.get('/ab-tests', { params });
    return response.data.data;
  },

  get: async (id: string): Promise<ABTest> => {
    const response = await apiClient.get(`/ab-tests/${id}`);
    return response.data.data;
  },

  create: async (data: CreateABTestDto): Promise<ABTest> => {
    const response = await apiClient.post('/ab-tests', data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/ab-tests/${id}`);
  },

  start: async (id: string): Promise<ABTest> => {
    const response = await apiClient.post(`/ab-tests/${id}/start`);
    return response.data.data;
  },

  stop: async (id: string): Promise<ABTest> => {
    const response = await apiClient.post(`/ab-tests/${id}/stop`);
    return response.data.data;
  },
};
