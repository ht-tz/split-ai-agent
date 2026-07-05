/**
 * 提示词模板工具
 */
export class PromptTemplate {
  private readonly template: string;
  private readonly inputVariables: string[];

  constructor(config: { template: string; inputVariables: string[] }) {
    this.template = config.template;
    this.inputVariables = config.inputVariables;
  }

  /**
   * 格式化模板
   */
  format(values: Record<string, unknown>): string {
    let result = this.template;

    for (const variable of this.inputVariables) {
      const value = values[variable];
      if (value === undefined) {
        throw new Error(`缺少模板变量: ${variable}`);
      }
      result = result.replace(new RegExp(`\\{${variable}\\}`, 'g'), String(value));
    }

    return result;
  }

  /**
   * 静态工厂方法
   */
  static fromTemplate(template: string): PromptTemplate {
    const matches = template.match(/\{(\w+)\}/g) || [];
    const inputVariables = [...new Set(matches.map((m) => m.slice(1, -1)))];
    return new PromptTemplate({ template, inputVariables });
  }
}

/**
 * 聊天提示词模板
 */
export class ChatPromptTemplate {
  private readonly messages: Array<{ role: string; template: PromptTemplate }>;

  constructor(messages: Array<{ role: string; template: PromptTemplate }>) {
    this.messages = messages;
  }

  /**
   * 格式化消息
   */
  format(values: Record<string, unknown>): Array<{ role: string; content: string }> {
    return this.messages.map((msg) => ({
      role: msg.role,
      content: msg.template.format(values),
    }));
  }

  /**
   * 从消息数组创建
   */
  static fromMessages(
    messages: Array<{ role: string; content: string }>,
  ): ChatPromptTemplate {
    return new ChatPromptTemplate(
      messages.map((msg) => ({
        role: msg.role,
        template: PromptTemplate.fromTemplate(msg.content),
      })),
    );
  }
}

/**
 * 常用提示词模板
 */
export const CommonPrompts = {
  /** 系统角色设定 */
  systemRole: (role: string, constraints?: string) =>
    PromptTemplate.fromTemplate(
      `你是一个${role}。${constraints ? `约束条件: ${constraints}` : ''}\n\n用户输入: {input}`,
    ),

  /** RAG 检索问答 */
  rag: () =>
    PromptTemplate.fromTemplate(
      `根据以下上下文回答问题。如果上下文中没有相关信息，请说明你不确定。\n\n上下文:\n{context}\n\n问题: {question}\n\n回答:`,
    ),

  /** 文本摘要 */
  summarize: () =>
    PromptTemplate.fromTemplate(
      `请对以下文本进行摘要，保留关键信息:\n\n{text}\n\n摘要:`,
    ),

  /** 思维链推理 */
  chainOfThought: () =>
    PromptTemplate.fromTemplate(
      `请逐步思考以下问题:\n\n问题: {question}\n\n让我们一步步分析:\n1.`,
    ),

  /** 工具选择 */
  toolSelection: (tools: string) =>
    PromptTemplate.fromTemplate(
      `根据用户输入，选择最合适的工具来完成任务。\n\n可用工具:\n${tools}\n\n用户输入: {input}\n\n选择的工具:`,
    ),
};
