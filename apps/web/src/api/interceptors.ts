import { apiClient } from './client';

export interface RequestConfig {
  url: string;
  method: string;
  headers: Record<string, string>;
  data?: unknown;
  params?: unknown;
}

export interface ResponseInfo {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  data: unknown;
}

export interface InterceptorHandlers {
  onRequest?: (config: RequestConfig) => RequestConfig | Promise<RequestConfig>;
  onRequestError?: (error: unknown) => unknown;
  onResponse?: (response: ResponseInfo) => ResponseInfo | Promise<ResponseInfo>;
  onResponseError?: (error: unknown) => unknown;
}

let requestInterceptorId: number | null = null;
let responseInterceptorId: number | null = null;

export const interceptors = {
  setup: (handlers: InterceptorHandlers): void => {
    if (requestInterceptorId !== null) {
      apiClient.interceptors.request.eject(requestInterceptorId);
    }
    if (responseInterceptorId !== null) {
      apiClient.interceptors.response.eject(responseInterceptorId);
    }

    if (handlers.onRequest || handlers.onRequestError) {
      requestInterceptorId = apiClient.interceptors.request.use(
        handlers.onRequest
          ? (config) => {
              const reqConfig: RequestConfig = {
                url: config.url ?? '',
                method: config.method ?? 'get',
                headers: config.headers as Record<string, string>,
                data: config.data,
                params: config.params,
              };
              const result = handlers.onRequest!(reqConfig);
              if (result instanceof Promise) {
                return result.then((r) => ({ ...config, ...r }));
              }
              return { ...config, ...result };
            }
          : undefined,
        handlers.onRequestError,
      );
    }

    if (handlers.onResponse || handlers.onResponseError) {
      responseInterceptorId = apiClient.interceptors.response.use(
        handlers.onResponse
          ? (response) => {
              const info: ResponseInfo = {
                status: response.status,
                statusText: response.statusText,
                headers: response.headers as Record<string, string>,
                data: response.data,
              };
              const result = handlers.onResponse!(info);
              if (result instanceof Promise) {
                return result.then(() => response);
              }
              return response;
            }
          : undefined,
        handlers.onResponseError,
      );
    }
  },

  clear: (): void => {
    if (requestInterceptorId !== null) {
      apiClient.interceptors.request.eject(requestInterceptorId);
      requestInterceptorId = null;
    }
    if (responseInterceptorId !== null) {
      apiClient.interceptors.response.eject(responseInterceptorId);
      responseInterceptorId = null;
    }
  },
};
