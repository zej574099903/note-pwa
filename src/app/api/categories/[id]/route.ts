import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Category from '@/models/Category';
import Article from '@/models/Article';

// GET - 获取单个分类
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await dbConnect();
        const { id } = await params;

        const category = await Category.findById(id).lean();

        if (!category) {
            return NextResponse.json({ error: '分类不存在' }, { status: 404 });
        }

        return NextResponse.json(category);
    } catch (error) {
        console.error('获取分类失败:', error);
        return NextResponse.json({ error: '获取分类失败' }, { status: 500 });
    }
}

// PUT - 更新分类
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await dbConnect();
        const { id } = await params;
        const body = await request.json();

        const category = await Category.findByIdAndUpdate(
            id,
            { $set: body },
            { new: true }
        );

        if (!category) {
            return NextResponse.json({ error: '分类不存在' }, { status: 404 });
        }

        return NextResponse.json(category);
    } catch (error) {
        console.error('更新分类失败:', error);
        return NextResponse.json({ error: '更新分类失败' }, { status: 500 });
    }
}

// DELETE - 删除分类（同时级联删除该分类下的所有文章）
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await dbConnect();
        const { id } = await params;

        const category = await Category.findByIdAndDelete(id);

        if (!category) {
            return NextResponse.json({ error: '分类不存在' }, { status: 404 });
        }

        // 级联删除该分类下的所有文章
        const deleteResult = await Article.deleteMany({ categoryId: id });

        return NextResponse.json({
            message: '删除成功',
            deletedArticles: deleteResult.deletedCount,
        });
    } catch (error) {
        console.error('删除分类失败:', error);
        return NextResponse.json({ error: '删除分类失败' }, { status: 500 });
    }
}
