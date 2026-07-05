import { useState, useCallback, useRef, useEffect } from 'react';

interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

interface UseApiReturn<T, A extends unknown[]> extends UseApiState<T> {
  execute: (...args: A) => Promise<T | null>;
  reset: () => void;
}

/**
 * 通用 API 调用 Hook，封装 loading/error 状态管理
 *
 * @param apiFn - API 函数
 * @param immediate - 是否立即执行（默认 false）
 * @param args - 立即执行时的参数
 */
export function useApi<T, A extends unknown[]>(
  apiFn: (...args: A) => Promise<T>,
  immediate = false,
  ...args: A
): UseApiReturn<T, A> {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: immediate,
    error: null,
  });

  const mountedRef = useRef(true);
  const apiFnRef = useRef(apiFn);
  apiFnRef.current = apiFn;

  const execute = useCallback(async (...callArgs: A): Promise<T | null> => {
    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const data = await apiFnRef.current(...callArgs);
      if (mountedRef.current) {
        setState({ data, loading: false, error: null });
      }
      return data;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : '请求失败，请重试';
      if (mountedRef.current) {
        setState((prev) => ({ ...prev, loading: false, error: errorMessage }));
      }
      return null;
    }
  }, []);

  const reset = useCallback(() => {
    setState({ data: null, loading: false, error: null });
  }, []);

  useEffect(() => {
    if (immediate) {
      execute(...args);
    }
    return () => {
      mountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [immediate]);

  return { ...state, execute, reset };
}
