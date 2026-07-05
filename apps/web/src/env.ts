import { z } from 'zod';

const envSchema = z.object({
  VITE_API_URL: z.string().url().default('http://localhost:4000/api'),
  VITE_APP_TITLE: z.string().default('NEXUS AI Agent'),
  VITE_WS_URL: z.string().url().optional(),
});

type EnvConfig = z.infer<typeof envSchema>;

function validateEnv(): EnvConfig {
  const result = envSchema.safeParse({
    VITE_API_URL: import.meta.env.VITE_API_URL,
    VITE_APP_TITLE: import.meta.env.VITE_APP_TITLE,
    VITE_WS_URL: import.meta.env.VITE_WS_URL,
  });

  if (!result.success) {
    console.error('❌ 环境变量验证失败:');
    const errors = result.error.flatten().fieldErrors;
    for (const [field, messages] of Object.entries(errors)) {
      if (messages) {
        console.error(`  ${field}: ${messages.join(', ')}`);
      }
    }

    // 开发环境警告，生产环境抛出错误
    if (import.meta.env.PROD) {
      throw new Error('环境变量验证失败');
    }

    // 返回默认值
    return {
      VITE_API_URL: 'http://localhost:4000/api',
      VITE_APP_TITLE: 'NEXUS AI Agent',
    };
  }

  return result.data;
}

export const env = validateEnv();
