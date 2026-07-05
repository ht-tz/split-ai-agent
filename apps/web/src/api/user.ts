import { apiClient } from './client';

export interface UserProfile {
  id: string;
  email: string;
  name: string | null;
  avatar: string | null;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfileDto {
  name?: string;
  avatar?: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

export interface ApiKey {
  id: string;
  name: string;
  key: string;
  lastUsedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export interface CreateApiKeyDto {
  name: string;
  expiresAt?: string;
}

export const userApi = {
  getProfile: async (): Promise<UserProfile> => {
    const response = await apiClient.get('/user/profile');
    return response.data.data;
  },

  updateProfile: async (data: UpdateProfileDto): Promise<UserProfile> => {
    const response = await apiClient.patch('/user/profile', data);
    return response.data.data;
  },

  changePassword: async (data: ChangePasswordDto): Promise<void> => {
    await apiClient.post('/user/change-password', data);
  },

  listApiKeys: async (): Promise<ApiKey[]> => {
    const response = await apiClient.get('/user/api-keys');
    return response.data.data;
  },

  createApiKey: async (data: CreateApiKeyDto): Promise<ApiKey> => {
    const response = await apiClient.post('/user/api-keys', data);
    return response.data.data;
  },

  deleteApiKey: async (id: string): Promise<void> => {
    await apiClient.delete(`/user/api-keys/${id}`);
  },
};
