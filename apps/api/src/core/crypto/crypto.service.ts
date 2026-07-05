import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import * as bcrypt from 'bcrypt';

/**
 * 加密服务 —— 提供 AES-256 加密/解密和 bcrypt 哈希
 */
@Injectable()
export class CryptoService {
  private readonly logger = new Logger(CryptoService.name);
  private readonly algorithm = 'aes-256-cbc';
  private readonly secretKey: Buffer;
  private readonly saltRounds = 10;

  constructor() {
    const key = process.env.CRYPTO_SECRET_KEY || 'default-secret-key-change-in-production-32b';
    this.secretKey = crypto.scryptSync(key, 'salt', 32);
  }

  /**
   * AES-256 加密
   */
  encrypt(text: string): string {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(this.algorithm, this.secretKey, iv);

    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    // 将 IV 和密文一起返回，用冒号分隔
    return `${iv.toString('hex')}:${encrypted}`;
  }

  /**
   * AES-256 解密
   */
  decrypt(encryptedText: string): string {
    const [ivHex, encrypted] = encryptedText.split(':');
    const iv = Buffer.from(ivHex, 'hex');

    const decipher = crypto.createDecipheriv(this.algorithm, this.secretKey, iv);

    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }

  /**
   * bcrypt 哈希
   */
  async hash(data: string): Promise<string> {
    return bcrypt.hash(data, this.saltRounds);
  }

  /**
   * bcrypt 比较
   */
  async compare(data: string, hash: string): Promise<boolean> {
    return bcrypt.compare(data, hash);
  }

  /**
   * 生成随机字节
   */
  generateRandomBytes(length: number): string {
    return crypto.randomBytes(length).toString('hex');
  }

  /**
   * 生成 UUID
   */
  generateUUID(): string {
    return crypto.randomUUID();
  }

  /**
   * SHA-256 哈希
   */
  sha256(data: string): string {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  /**
   * HMAC 签名
   */
  hmacSign(data: string, secret?: string): string {
    const key = secret || process.env.HMAC_SECRET || 'default-hmac-secret';
    return crypto.createHmac('sha256', key).update(data).digest('hex');
  }

  /**
   * HMAC 验证
   */
  hmacVerify(data: string, signature: string, secret?: string): boolean {
    const expected = this.hmacSign(data, secret);
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  }
}
