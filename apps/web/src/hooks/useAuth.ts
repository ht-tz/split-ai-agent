import { useCallback } from 'react';
import { useAuthStore } from '../stores/authStore';
import { authApi } from '../api/auth';
import type { LoginDto, RegisterDto } from '../api/auth';

interface UseAuthReturn {
  user: ReturnType<typeof useAuthStore.getState>['user'];
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (data: LoginDto) => Promise<boolean>;
  register: (data: RegisterDto) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  clearError: () => void;
}

export function useAuth(): UseAuthReturn {
  const store = useAuthStore();

  const login = useCallback(
    async (data: LoginDto): Promise<boolean> => {
      try {
        const response = await authApi.login(data);
        store.setAuth(response.user, response.accessToken, response.refreshToken);
        return true;
      } catch (err) {
        const message = err instanceof Error ? err.message : '登录失败';
        throw new Error(message);
      }
    },
    [store],
  );

  const register = useCallback(
    async (data: RegisterDto): Promise<boolean> => {
      try {
        const response = await authApi.register(data);
        store.setAuth(response.user, response.accessToken, response.refreshToken);
        return true;
      } catch (err) {
        const message = err instanceof Error ? err.message : '注册失败';
        throw new Error(message);
      }
    },
    [store],
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      store.logout();
    }
  }, [store]);

  const refreshUser = useCallback(async () => {
    try {
      const user = await authApi.getMe();
      store.updateUser(user);
    } catch {
      store.logout();
    }
  }, [store]);

  const clearError = useCallback(() => {
    // authStore 没有 error 状态，此处为兼容预留
  }, []);

  return {
    user: store.user,
    isAuthenticated: store.isAuthenticated,
    isLoading: false,
    error: null,
    login,
    register,
    logout,
    refreshUser,
    clearError,
  };
}
