import { Injectable } from '@nestjs/common';

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute: (params: Record<string, unknown>) => Promise<unknown>;
}

/**
 * 字数统计工具 —— 统计文本的字数、字符数、行数等
 */
@Injectable()
export class WordCountTool implements ToolDefinition {
  name = 'word_count';
  description = '字数统计工具，统计文本的字数、字符数、行数、段落数等';
  parameters = {
    type: 'object',
    properties: {
      text: {
        type: 'string',
        description: '要统计的文本内容',
      },
      language: {
        type: 'string',
        description: '文本语言，影响字数统计方式',
        enum: ['auto', 'zh', 'en'],
        default: 'auto',
      },
    },
    required: ['text'],
  };

  async execute(params: Record<string, unknown>): Promise<unknown> {
    const text = params.text as string;
    const language = (params.language as string) || 'auto';

    if (!text) {
      throw new Error('缺少参数: text');
    }

    // 基本统计
    const charCount = text.length;
    const charNoSpaces = text.replace(/\s/g, '').length;
    const lineCount = text.split('\n').length;
    const paragraphCount = text.split(/\n\s*\n/).filter((p) => p.trim()).length;

    // 中文字符统计
    const chineseChars = text.match(/[一-鿿]/g) || [];
    const chineseCharCount = chineseChars.length;

    // 英文单词统计
    const englishWords = text.match(/[a-zA-Z]+/g) || [];
    const englishWordCount = englishWords.length;

    // 数字统计
    const numbers = text.match(/\d+/g) || [];
    const numberCount = numbers.length;

    // 标点符号统计
    const punctuation = text.match(/[.,;:!?，。；：！？、""''【】（）()\[\]{}\-]/g) || [];
    const punctuationCount = punctuation.length;

    // 估算阅读时间（中文 300 字/分钟，英文 200 词/分钟）
    const readingTimeMinutes =
      language === 'en'
        ? Math.ceil(englishWordCount / 200)
        : Math.ceil((chineseCharCount + englishWordCount) / 300);

    // 估算 token 数量（粗略估算：中文 1 字 ≈ 2 token，英文 1 词 ≈ 1.3 token）
    const estimatedTokens = Math.ceil(chineseCharCount * 2 + englishWordCount * 1.3);

    return {
      characters: {
        total: charCount,
        withoutSpaces: charNoSpaces,
        chinese: chineseCharCount,
        english: englishWordCount,
        numbers: numberCount,
        punctuation: punctuationCount,
      },
      words: {
        total: chineseCharCount + englishWordCount,
        chinese: chineseCharCount,
        english: englishWordCount,
      },
      lines: lineCount,
      paragraphs: paragraphCount,
      readingTime: {
        minutes: readingTimeMinutes,
        display: readingTimeMinutes < 1 ? '不到 1 分钟' : `约 ${readingTimeMinutes} 分钟`,
      },
      estimatedTokens,
    };
  }
}
