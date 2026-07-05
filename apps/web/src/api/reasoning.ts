import { apiClient } from './client';

export interface DecomposeResult {
  task: string;
  subtasks: Array<{
    id: string;
    description: string;
    dependencies: string[];
    estimatedComplexity: 'low' | 'medium' | 'high';
  }>;
}

export interface ReflectResult {
  originalResponse: string;
  critique: string;
  improvedResponse: string;
  confidence: number;
  issues: string[];
}

export interface DecomposeDto {
  task: string;
  modelId?: string;
  maxSubtasks?: number;
}

export interface ReflectDto {
  response: string;
  context: string;
  modelId?: string;
  criteria?: string[];
}

export const reasoningApi = {
  decompose: async (data: DecomposeDto): Promise<DecomposeResult> => {
    const response = await apiClient.post('/reasoning/decompose', data);
    return response.data.data;
  },

  reflect: async (data: ReflectDto): Promise<ReflectResult> => {
    const response = await apiClient.post('/reasoning/reflect', data);
    return response.data.data;
  },
};
