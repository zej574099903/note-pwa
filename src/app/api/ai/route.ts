import { NextRequest, NextResponse } from 'next/server';
import { formatMarkdown, generateExcerpt, generateTags, continueWriting } from '@/lib/ai';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { action, content, prompt } = body;

        let result: string | string[];

        switch (action) {
            case 'format':
                result = await formatMarkdown(content);
                break;
            case 'excerpt':
                result = await generateExcerpt(content);
                break;
            case 'tags':
                result = await generateTags(content);
                break;
            case 'continue':
                result = await continueWriting(prompt || content);
                break;
            default:
                return NextResponse.json({ error: '未知的操作类型' }, { status: 400 });
        }

        return NextResponse.json({ result });
    } catch (error) {
        console.error('AI 处理失败:', error);
        return NextResponse.json({ error: 'AI 处理失败' }, { status: 500 });
    }
}
