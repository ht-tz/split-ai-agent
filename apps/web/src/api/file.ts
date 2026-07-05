import { apiClient } from './client';

export interface UploadedFile {
  id: string;
  name: string;
  url: string;
  size: number;
  mimeType: string;
  createdAt: string;
}

export const fileApi = {
  upload: async (file: File, folder?: string): Promise<UploadedFile> => {
    const formData = new FormData();
    formData.append('file', file);
    if (folder) {
      formData.append('folder', folder);
    }
    const response = await apiClient.post('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data;
  },

  download: async (id: string): Promise<Blob> => {
    const response = await apiClient.get(`/files/${id}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },

  get: async (id: string): Promise<UploadedFile> => {
    const response = await apiClient.get(`/files/${id}`);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/files/${id}`);
  },

  list: async (params?: { folder?: string; page?: number; limit?: number }): Promise<{ data: UploadedFile[]; total: number }> => {
    const response = await apiClient.get('/files', { params });
    return response.data.data;
  },
};
