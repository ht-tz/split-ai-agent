import { apiClient } from './client';

export interface ExportOptions {
  type: 'agent' | 'chat' | 'knowledge' | 'prompt';
  ids: string[];
  format: 'json' | 'csv' | 'markdown';
  includeMetadata?: boolean;
}

export interface ImportOptions {
  type: 'agent' | 'chat' | 'knowledge' | 'prompt';
  format: 'json' | 'csv';
  file: File;
  overwrite?: boolean;
}

export interface ExportResult {
  downloadUrl: string;
  filename: string;
  size: number;
  format: string;
}

export interface ImportResult {
  imported: number;
  skipped: number;
  errors: string[];
}

export const exportApi = {
  export: async (data: ExportOptions): Promise<ExportResult> => {
    const response = await apiClient.post('/export', data);
    return response.data.data;
  },

  import: async (data: ImportOptions): Promise<ImportResult> => {
    const formData = new FormData();
    formData.append('file', data.file);
    formData.append('type', data.type);
    formData.append('format', data.format);
    if (data.overwrite !== undefined) {
      formData.append('overwrite', String(data.overwrite));
    }
    const response = await apiClient.post('/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data;
  },

  download: async (url: string): Promise<Blob> => {
    const response = await apiClient.get(url, { responseType: 'blob' });
    return response.data;
  },
};
