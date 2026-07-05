import { apiClient } from './client';

export interface PerformanceMetrics {
  agentId: string;
  period: 'hour' | 'day' | 'week' | 'month';
  metrics: {
    totalRequests: number;
    avgLatency: number;
    p50Latency: number;
    p95Latency: number;
    p99Latency: number;
    errorRate: number;
    tokenUsage: {
      input: number;
      output: number;
      total: number;
    };
    cost: number;
  };
}

export interface PerformanceQuery {
  agentId?: string;
  period: 'hour' | 'day' | 'week' | 'month';
  startDate?: string;
  endDate?: string;
}

export const performanceApi = {
  getMetrics: async (query: PerformanceQuery): Promise<PerformanceMetrics> => {
    const response = await apiClient.get('/performance/metrics', { params: query });
    return response.data.data;
  },

  getOverview: async (params?: { period?: string }): Promise<{
    totalRequests: number;
    totalCost: number;
    avgLatency: number;
    activeAgents: number;
  }> => {
    const response = await apiClient.get('/performance/overview', { params });
    return response.data.data;
  },

  getUsage: async (params?: { startDate?: string; endDate?: string }): Promise<Array<{
    date: string;
    requests: number;
    tokens: number;
    cost: number;
  }>> => {
    const response = await apiClient.get('/performance/usage', { params });
    return response.data.data;
  },
};
