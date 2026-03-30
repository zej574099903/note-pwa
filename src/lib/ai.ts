import OpenAI from 'openai';
import { HttpsProxyAgent } from 'https-proxy-agent';

// 代理地址（本地开发用）
const PROXY_URL = process.env.https_proxy || process.env.http_proxy;
const agent = PROXY_URL ? new HttpsProxyAgent(PROXY_URL) : undefined;

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: process.env.OPENAI_BASE_URL,
    timeout: 60000,
    maxRetries: 3,
    // @ts-expect-error - httpAgent 类型定义可能未更新
    httpAgent: agent,
});

/**
 * AI 格式整理 - 优化 Markdown 文章格式
 */
export async function formatMarkdown(content: string): Promise<string> {
    const response = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'glm-4-flash',
        messages: [
            {
                role: 'system',
                content: `你是一个专业的文章编辑。请帮助用户整理 Markdown 文章格式，包括：
1. 修正标点符号（统一使用中文标点）
2. 优化段落结构
3. 添加适当的标题层级
4. 修正列表格式
5. 保持原文意思不变

直接返回整理后的 Markdown 内容，不要添加任何解释。`,
            },
            {
                role: 'user',
                content: content,
            },
        ],
        temperature: 0.3,
        max_tokens: 4000,
    });

    return response.choices[0]?.message?.content || content;
}

/**
 * AI 生成摘要
 */
export async function generateExcerpt(content: string): Promise<string> {
    const response = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'glm-4-flash',
        messages: [
            {
                role: 'system',
                content: '请阅读文章内容，生成一段 100 字以内的简洁摘要。直接输出摘要内容，不要包含其他文字。',
            },
            {
                role: 'user',
                content: content.slice(0, 2000),
            },
        ],
        temperature: 0.5,
        max_tokens: 200,
    });

    return response.choices[0]?.message?.content?.trim() || '';
}

/**
 * AI 生成标签
 */
export async function generateTags(content: string): Promise<string[]> {
    const response = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'glm-4-flash',
        messages: [
            {
                role: 'system',
                content: '请阅读文章内容，提取 3-5 个关键词作为标签。用逗号分隔，不要包含其他文字。',
            },
            {
                role: 'user',
                content: content.slice(0, 2000),
            },
        ],
        temperature: 0.5,
        max_tokens: 100,
    });

    const tagsStr = response.choices[0]?.message?.content || '';
    return tagsStr
        .replace(/，/g, ',')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
}

/**
 * AI 辅助续写
 */
export async function continueWriting(prompt: string): Promise<string> {
    const response = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'glm-4-flash',
        messages: [
            {
                role: 'system',
                content: '你是一个专业的写作助手。请根据用户提供的内容，自然地续写下去。使用 Markdown 格式，保持风格一致。',
            },
            {
                role: 'user',
                content: `请帮我续写以下内容：\n\n${prompt}`,
            },
        ],
        temperature: 0.7,
        max_tokens: 1000,
    });

    return response.choices[0]?.message?.content || '';
}

export default openai;
