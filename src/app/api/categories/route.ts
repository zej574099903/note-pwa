import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Category from '@/models/Category';

// GET - 获取分类列表
export async function GET() {
    try {
        await dbConnect();

        const categories = await Category.find()
            .sort({ order: 1, createdAt: -1 })
            .lean();

        return NextResponse.json(categories);
    } catch (error) {
        console.error('获取分类列表失败:', error);
        return NextResponse.json({ error: '获取分类列表失败' }, { status: 500 });
    }
}

// POST - 创建新分类
export async function POST(request: NextRequest) {
    try {
        await dbConnect();

        const body = await request.json();
        const { name, icon, description, order } = body;

        const category = await Category.create({
            name,
            icon: icon || '📁',
            description,
            order: order || 0,
        });

        return NextResponse.json(category, { status: 201 });
    } catch (error) {
        console.error('创建分类失败:', error);
        return NextResponse.json({ error: '创建分类失败' }, { status: 500 });
    }
}
