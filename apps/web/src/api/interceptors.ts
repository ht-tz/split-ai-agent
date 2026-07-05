import { apiClient } from './client';
import type { InternalAxiosRequestConfig, AxiosResponse } from 'axios';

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
          ? (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig | Promise<InternalAxiosRequestConfig> => {
              const reqConfig: RequestConfig = {
                url: config.url ?? '',
                method: config.method ?? 'get',
                headers: config.headers as unknown as Record<string, string>,
                data: config.data,
                params: config.params,
              };
              const result = handlers.onRequest!(reqConfig);
              if (result instanceof Promise) {
                return result.then((r) => {
                  config.url = r.url;
                  config.method = r.method;
                  config.data = r.data;
                  config.params = r.params;
                  return config;
                });
              }
              config.url = result.url;
              config.method = result.method;
              config.data = result.data;
              config.params = result.params;
              return config;
            }
          : undefined,
        handlers.onRequestError,
      );
    }

    if (handlers.onResponse || handlers.onResponseError) {
      responseInterceptorId = apiClient.interceptors.response.use(
        handlers.onResponse
          ? (response: AxiosResponse): AxiosResponse | Promise<AxiosResponse> => {
              const info: ResponseInfo = {
                status: response.status,
                statusText: response.statusText,
                headers: response.headers as unknown as Record<string, string>,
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
