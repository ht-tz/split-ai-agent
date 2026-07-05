import { useState, useCallback, useRef, useEffect } from 'react';

interface UseSSEOptions {
  url: string;
  headers?: Record<string, string>;
  body?: string;
  method?: 'GET' | 'POST';
  onMessage?: (data: string) => void;
  onError?: (error: Event) => void;
  onOpen?: () => void;
  onClose?: () => void;
  autoConnect?: boolean;
}

interface UseSSEReturn<T> {
  data: T | null;
  text: string;
  isConnected: boolean;
  error: string | null;
  connect: () => void;
  disconnect: () => void;
}

/**
 * SSE 流式通信 Hook
 *
 * 支持 GET 和 POST 方式的 SSE 连接，自动处理连接生命周期。
 * POST 方式使用 fetch + ReadableStream 实现。
 */
export function useSSE<T = unknown>(options: UseSSEOptions): UseSSEReturn<T> {
  const { url, headers, body, method = 'GET', onMessage, onError, onOpen, onClose, autoConnect = false } = options;

  const [data, setData] = useState<T | null>(null);
  const [text, setText] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const disconnect = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsConnected(false);
    optionsRef.current.onClose?.();
  }, []);

  const connect = useCallback(() => {
    disconnect();
    setError(null);
    setText('');
    setData(null);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const fetchOptions: RequestInit = {
      method,
      headers: {
        'Accept': 'text/event-stream',
        ...headers,
      },
      signal: controller.signal,
    };

    if (body && method === 'POST') {
      fetchOptions.body = body;
    }

    (async () => {
      try {
        const token = localStorage.getItem('accessToken');
        if (token) {
          (fetchOptions.headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(url, fetchOptions);

        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }

        setIsConnected(true);
        optionsRef.current.onOpen?.();

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error('ReadableStream not supported');
        }

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith(':')) continue;

            if (trimmed.startsWith('data: ')) {
              const payload = trimmed.slice(6);
              setText((prev) => prev + payload);

              try {
                const parsed = JSON.parse(payload) as T;
                setData(parsed);
              } catch {
                // 非 JSON 数据，仅更新 text
              }

              optionsRef.current.onMessage?.(payload);
            }
          }
        }

        setIsConnected(false);
        optionsRef.current.onClose?.();
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        const errorMessage = err instanceof Error ? err.message : 'SSE 连接失败';
        setError(errorMessage);
        setIsConnected(false);
        optionsRef.current.onError?.(err as Event);
      }
    })();
  }, [url, headers, body, method, disconnect]);

  useEffect(() => {
    if (autoConnect) {
      connect();
    }
    return () => {
      disconnect();
    };
  }, [autoConnect, connect, disconnect]);

  return { data, text, isConnected, error, connect, disconnect };
}
