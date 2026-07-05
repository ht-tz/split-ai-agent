import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';

// 加密密钥 - 生产环境应从环境变量读取
const ENCRYPTION_KEY =
  process.env.ENCRYPTION_KEY || 'default-encryption-key-change-in-production-32bytes!!';
const ALGORITHM = 'aes-256-cbc';

/**
 * 加密文本
 */
export function encrypt(text: string): string {
  if (!text) return '';

  const key = Buffer.from(ENCRYPTION_KEY.slice(0, 32), 'utf8');
  const iv = randomBytes(16);
  const cipher = createCipheriv(ALGORITHM, key, iv);

  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');

  return `${iv.toString('hex')}:${encrypted}`;
}

/**
 * 解密文本
 */
export function decrypt(encryptedText: string): string {
  if (!encryptedText) return '';

  const key = Buffer.from(ENCRYPTION_KEY.slice(0, 32), 'utf8');
  const [ivHex, encrypted] = encryptedText.split(':');

  const iv = Buffer.from(ivHex, 'hex');
  const decipher = createDecipheriv(ALGORITHM, key, iv);

  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}

/**
 * 获取 API Key 前缀（用于显示）
 */
export function keyPrefix(apiKey: string): string {
  if (!apiKey) return '';
  return apiKey.slice(0, 7);
}
