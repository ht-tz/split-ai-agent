import { apiClient } from './client';

export interface KnowledgeBase {
  id: string;
  name: string;
  description: string | null;
  documentCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Document {
  id: string;
  knowledgeBaseId: string;
  name: string;
  content: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface CreateKnowledgeBaseDto {
  name: string;
  description?: string;
}

export interface UpdateKnowledgeBaseDto {
  name?: string;
  description?: string;
}

export interface SearchDto {
  query: string;
  knowledgeBaseId: string;
  topK?: number;
}

export interface RagDto {
  query: string;
  knowledgeBaseIds: string[];
  modelId?: string;
  maxTokens?: number;
}

export const knowledgeApi = {
  list: async (params?: { page?: number; limit?: number }): Promise<{ data: KnowledgeBase[]; total: number }> => {
    const response = await apiClient.get('/knowledge', { params });
    return response.data.data;
  },

  get: async (id: string): Promise<KnowledgeBase> => {
    const response = await apiClient.get(`/knowledge/${id}`);
    return response.data.data;
  },

  create: async (data: CreateKnowledgeBaseDto): Promise<KnowledgeBase> => {
    const response = await apiClient.post('/knowledge', data);
    return response.data.data;
  },

  update: async (id: string, data: UpdateKnowledgeBaseDto): Promise<KnowledgeBase> => {
    const response = await apiClient.patch(`/knowledge/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/knowledge/${id}`);
  },

  search: async (data: SearchDto): Promise<Document[]> => {
    const response = await apiClient.post('/knowledge/search', data);
    return response.data.data;
  },

  rag: async (data: RagDto): Promise<{ answer: string; sources: Document[] }> => {
    const response = await apiClient.post('/knowledge/rag', data);
    return response.data.data;
  },

  uploadDocument: async (knowledgeBaseId: string, file: File): Promise<Document> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await apiClient.post(`/knowledge/${knowledgeBaseId}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data;
  },

  deleteDocument: async (knowledgeBaseId: string, documentId: string): Promise<void> => {
    await apiClient.delete(`/knowledge/${knowledgeBaseId}/documents/${documentId}`);
  },
};
