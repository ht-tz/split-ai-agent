import { apiClient } from './client';

export interface Evaluation {
  id: string;
  name: string;
  agentId: string;
  dataset: EvaluationDataset;
  results: EvaluationResult[];
  status: 'pending' | 'running' | 'completed' | 'failed';
  createdAt: string;
  completedAt: string | null;
}

export interface EvaluationDataset {
  id: string;
  name: string;
  testCases: TestCase[];
}

export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  metadata?: Record<string, unknown>;
}

export interface EvaluationResult {
  testCaseId: string;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  scores: Record<string, number>;
  passed: boolean;
}

export interface CreateEvaluationDto {
  name: string;
  agentId: string;
  datasetId: string;
  metrics?: string[];
}

export const evaluationApi = {
  list: async (params?: { agentId?: string; status?: string; page?: number; limit?: number }): Promise<{ data: Evaluation[]; total: number }> => {
    const response = await apiClient.get('/evaluations', { params });
    return response.data.data;
  },

  get: async (id: string): Promise<Evaluation> => {
    const response = await apiClient.get(`/evaluations/${id}`);
    return response.data.data;
  },

  create: async (data: CreateEvaluationDto): Promise<Evaluation> => {
    const response = await apiClient.post('/evaluations', data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/evaluations/${id}`);
  },

  run: async (id: string): Promise<Evaluation> => {
    const response = await apiClient.post(`/evaluations/${id}/run`);
    return response.data.data;
  },
};
