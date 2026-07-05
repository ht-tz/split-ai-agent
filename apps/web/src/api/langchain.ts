import { apiClient } from './client';

export interface LangChainMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LangChainChatDto {
  messages: LangChainMessage[];
  modelId?: string;
  tools?: string[];
  stream?: boolean;
}

export interface LangChainGraphDto {
  nodes: Array<{ id: string; type: string; config: Record<string, unknown> }>;
  edges: Array<{ from: string; to: string; condition?: string }>;
  input: Record<string, unknown>;
}

export interface GraphRunResult {
  output: Record<string, unknown>;
  steps: Array<{
    nodeId: string;
    input: unknown;
    output: unknown;
    duration: number;
  }>;
  totalDuration: number;
}

export const langchainApi = {
  chat: async (data: LangChainChatDto): Promise<unknown> => {
    const response = await apiClient.post('/langchain/chat', data);
    return response.data.data;
  },

  runGraph: async (data: LangChainGraphDto): Promise<GraphRunResult> => {
    const response = await apiClient.post('/langchain/graph', data);
    return response.data.data;
  },
};
