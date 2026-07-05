import { useCallback, useRef } from 'react';
import { useChatStore } from '../stores/chatStore';
import { chatApi } from '../api/chat';
import { useSSE } from './useSSE';
import type { Message, Session } from '@ai/shared';

interface UseChatOptions {
  agentId?: string;
  stream?: boolean;
}

interface UseChatReturn {
  sessions: Session[];
  currentSession: Session | null;
  messages: Message[];
  isLoading: boolean;
  isStreaming: boolean;
  error: string | null;
  streamText: string;

  sendMessage: (content: string) => Promise<void>;
  loadSessions: () => Promise<void>;
  createSession: (title?: string) => Promise<Session | null>;
  selectSession: (sessionId: string) => Promise<void>;
  deleteSession: (sessionId: string) => Promise<void>;
  clearError: () => void;
}

export function useChat(options: UseChatOptions = {}): UseChatReturn {
  const { agentId, stream = true } = options;
  const store = useChatStore();
  const sessionIdRef = useRef<string | null>(null);

  const { text: streamText, connect: startStream } = useSSE({
    url: `${import.meta.env.VITE_API_URL || 'http://localhost:4000/api'}/chat`,
    method: 'POST',
    onMessage: (data) => {
      store.setStreaming(true);
      try {
        const parsed = JSON.parse(data);
        if (parsed.done) {
          store.setStreaming(false);
          if (parsed.message) {
            store.addMessage(parsed.message);
          }
        }
      } catch {
        // 流式文本片段，由 useSSE 的 text 状态处理
      }
    },
    onError: () => {
      store.setStreaming(false);
      store.setError('流式响应失败');
    },
  });

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim()) return;

      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: 'user',
        content,
        sessionId: sessionIdRef.current ?? '',
        createdAt: new Date().toISOString(),
      };
      store.addMessage(userMessage);
      store.setLoading(true);
      store.setError(null);

      try {
        if (stream) {
          const body = JSON.stringify({
            sessionId: sessionIdRef.current,
            agentId,
            messages: [{ role: 'user', content }],
            stream: true,
          });
          startStream();
          // POST body 通过 useSSE options 传入，这里直接调用
          const response = await fetch(
            `${import.meta.env.VITE_API_URL || 'http://localhost:4000/api'}/chat`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Accept': 'text/event-stream',
                Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
              },
              body,
            },
          );

          if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
          }
        } else {
          const result = await chatApi.sendMessage({
            sessionId: sessionIdRef.current ?? undefined,
            agentId,
            messages: [{ role: 'user', content }],
          });
          if (result) {
            store.addMessage(result as Message);
          }
        }
      } catch (err) {
        store.setError(err instanceof Error ? err.message : '发送失败');
      } finally {
        store.setLoading(false);
      }
    },
    [agentId, stream, store, startStream],
  );

  const loadSessions = useCallback(async () => {
    store.setLoading(true);
    try {
      const sessions = await chatApi.getSessions();
      store.setSessions(sessions);
    } catch (err) {
      store.setError(err instanceof Error ? err.message : '加载会话失败');
    } finally {
      store.setLoading(false);
    }
  }, [store]);

  const createSession = useCallback(
    async (title?: string): Promise<Session | null> => {
      try {
        const session = await chatApi.createSession({ title, agentId });
        store.setSessions([...store.sessions, session]);
        store.setCurrentSession(session);
        store.setMessages([]);
        sessionIdRef.current = session.id;
        return session;
      } catch (err) {
        store.setError(err instanceof Error ? err.message : '创建会话失败');
        return null;
      }
    },
    [agentId, store],
  );

  const selectSession = useCallback(
    async (sessionId: string) => {
      store.setLoading(true);
      try {
        const [session, messages] = await Promise.all([
          chatApi.getSession(sessionId),
          chatApi.getMessages(sessionId),
        ]);
        store.setCurrentSession(session);
        store.setMessages(messages);
        sessionIdRef.current = sessionId;
      } catch (err) {
        store.setError(err instanceof Error ? err.message : '加载会话失败');
      } finally {
        store.setLoading(false);
      }
    },
    [store],
  );

  const deleteSession = useCallback(
    async (sessionId: string) => {
      try {
        await chatApi.deleteSession(sessionId);
        store.setSessions(store.sessions.filter((s) => s.id !== sessionId));
        if (store.currentSession?.id === sessionId) {
          store.setCurrentSession(null);
          store.setMessages([]);
          sessionIdRef.current = null;
        }
      } catch (err) {
        store.setError(err instanceof Error ? err.message : '删除会话失败');
      }
    },
    [store],
  );

  const clearError = useCallback(() => {
    store.setError(null);
  }, [store]);

  return {
    sessions: store.sessions,
    currentSession: store.currentSession,
    messages: store.messages,
    isLoading: store.isLoading,
    isStreaming: store.isStreaming,
    error: store.error,
    streamText,
    sendMessage,
    loadSessions,
    createSession,
    selectSession,
    deleteSession,
    clearError,
  };
}
