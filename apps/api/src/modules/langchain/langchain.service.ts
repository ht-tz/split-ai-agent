import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateChainDto } from './dto';

@Injectable()
export class LangchainService {
  private chains: Map<string, any> = new Map();

  async createChain(dto: CreateChainDto) {
    // TODO: 集成 LangChain 创建链
    const id = Date.now().toString(36);
    const chain = { id, ...dto, createdAt: new Date() };
    this.chains.set(id, chain);
    return chain;
  }

  async getChains() {
    return Array.from(this.chains.values());
  }

  async runChain(id: string, input: string) {
    const chain = this.chains.get(id);
    if (!chain) {
      throw new NotFoundException('链不存在');
    }

    // TODO: 实际调用 LangChain 执行链
    return {
      chainId: id,
      input,
      output: null,
      steps: [],
    };
  }
}
