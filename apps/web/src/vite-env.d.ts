/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** API 服务地址 */
  readonly VITE_API_URL: string;
  /** 应用标题 */
  readonly VITE_APP_TITLE: string;
  /** WebSocket 地址 */
  readonly VITE_WS_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
