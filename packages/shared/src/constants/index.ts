// API 常量
export const API_PREFIX = '/api';

// 分页默认值
export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// 角色
export const ROLES = {
  USER: 'user',
  ADMIN: 'admin',
} as const;

// 消息角色
export const MESSAGE_ROLES = {
  SYSTEM: 'system',
  USER: 'user',
  ASSISTANT: 'assistant',
  TOOL: 'tool',
} as const;

// Agent 步骤类型
export const AGENT_STEP_KINDS = {
  PLAN: 'plan',
  THOUGHT: 'thought',
  TOOL_CALL: 'tool_call',
  TOOL_RESULT: 'tool_result',
  REFLECTION: 'reflection',
  DELTA: 'delta',
  DONE: 'done',
  ERROR: 'error',
  MEMORY_INJECTION: 'memory_injection',
} as const;

// 工具调用状态
export const TOOL_CALL_STATUS = {
  PENDING: 'pending',
  RUNNING: 'running',
  SUCCESS: 'success',
  ERROR: 'error',
} as const;

// 记忆类型
export const MEMORY_KINDS = {
  LONG: 'long',
  EPISODIC: 'episodic',
} as const;

// HTTP 状态码
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
} as const;

// 错误代码
export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  PROVIDER_ERROR: 'PROVIDER_ERROR',
} as const;
