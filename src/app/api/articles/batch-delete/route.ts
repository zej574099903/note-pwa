import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Article from '@/models/Article';

// POST - 批量删除文章
export async function POST(request: NextRequest) {
    try {
        await dbConnect();

        const body = await request.json();
        const { ids } = body;

        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            return NextResponse.json({ error: '请提供要删除的文章 ID 列表' }, { status: 400 });
        }

        const result = await Article.deleteMany({ _id: { $in: ids } });

        return NextResponse.json({
            message: '批量删除成功',
            deletedCount: result.deletedCount,
        });
    } catch (error) {
        console.error('批量删除文章失败:', error);
        return NextResponse.json({ error: '批量删除失败' }, { status: 500 });
    }
}
