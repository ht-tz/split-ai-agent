import { apiClient } from './client';
import type { Message, Session } from '@ai/shared';

export const chatApi = {
  getSessions: async (): Promise<Session[]> => {
    const response = await apiClient.get('/chat/sessions');
    return response.data.data;
  },

  createSession: async (data: { title?: string; agentId?: string }): Promise<Session> => {
    const response = await apiClient.post('/chat/sessions', data);
    return response.data.data;
  },

  getSession: async (sessionId: string): Promise<Session> => {
    const response = await apiClient.get(`/chat/sessions/${sessionId}`);
    return response.data.data;
  },

  updateSession: async (sessionId: string, data: { title: string }): Promise<Session> => {
    const response = await apiClient.patch(`/chat/sessions/${sessionId}`, data);
    return response.data.data;
  },

  deleteSession: async (sessionId: string): Promise<void> => {
    await apiClient.delete(`/chat/sessions/${sessionId}`);
  },

  getMessages: async (sessionId: string): Promise<Message[]> => {
    const response = await apiClient.get(`/chat/sessions/${sessionId}/messages`);
    return response.data.data;
  },

  sendMessage: async (data: {
    sessionId?: string;
    agentId?: string;
    messages: Array<{ role: string; content: string }>;
    stream?: boolean;
  }) => {
    const response = await apiClient.post('/chat', data);
    return response.data.data;
  },
};
