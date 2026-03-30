import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Article from '@/models/Article';
import Category from '@/models/Category';

// GET - 获取单篇文章
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await dbConnect();
        const { id } = await params;

        const article = await Article.findById(id)
            .populate('categoryId', 'name icon')
            .lean();

        if (!article) {
            return NextResponse.json({ error: '文章不存在' }, { status: 404 });
        }

        // 增加阅读量
        await Article.findByIdAndUpdate(id, { $inc: { views: 1 } });

        return NextResponse.json(article);
    } catch (error) {
        console.error('获取文章失败:', error);
        return NextResponse.json({ error: '获取文章失败' }, { status: 500 });
    }
}

// PUT - 更新文章
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await dbConnect();
        const { id } = await params;
        const body = await request.json();

        const article = await Article.findByIdAndUpdate(
            id,
            { $set: body },
            { new: true }
        );

        if (!article) {
            return NextResponse.json({ error: '文章不存在' }, { status: 404 });
        }

        return NextResponse.json(article);
    } catch (error) {
        console.error('更新文章失败:', error);
        return NextResponse.json({ error: '更新文章失败' }, { status: 500 });
    }
}

// DELETE - 删除文章
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await dbConnect();
        const { id } = await params;

        const article = await Article.findByIdAndDelete(id);

        if (!article) {
            return NextResponse.json({ error: '文章不存在' }, { status: 404 });
        }

        // 更新分类的文章数量
        if (article.categoryId) {
            await Category.findByIdAndUpdate(article.categoryId, {
                $inc: { articleCount: -1 },
            });
        }

        return NextResponse.json({ message: '删除成功' });
    } catch (error) {
        console.error('删除文章失败:', error);
        return NextResponse.json({ error: '删除文章失败' }, { status: 500 });
    }
}
