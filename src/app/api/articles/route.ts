import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Article from '@/models/Article';
import Category from '@/models/Category';

// GET - 获取文章列表
export async function GET(request: NextRequest) {
    try {
        await dbConnect();

        const { searchParams } = new URL(request.url);
        const categoryId = searchParams.get('categoryId');
        const search = searchParams.get('search');
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '20');
        const skip = (page - 1) * limit;

        // 构建查询条件
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const query: any = { published: true };

        if (categoryId) {
            query.categoryId = categoryId;
        } else {
            // 未指定分类时，只返回有效分类下的文章（过滤孤立文章）
            const validCategories = await Category.find().select('_id').lean();
            const validCategoryIds = validCategories.map((c) => c._id);
            query.categoryId = { $in: validCategoryIds };
        }

        if (search) {
            query.$text = { $search: search };
        }

        const [articles, total] = await Promise.all([
            Article.find(query)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .select('-content') // 列表不返回完整内容
                .populate('categoryId', 'name icon')
                .lean(),
            Article.countDocuments(query),
        ]);

        return NextResponse.json({
            articles,
            total,
            page,
            totalPages: Math.ceil(total / limit),
        });
    } catch (error) {
        console.error('获取文章列表失败:', error);
        return NextResponse.json({ error: '获取文章列表失败' }, { status: 500 });
    }
}

// POST - 创建新文章
export async function POST(request: NextRequest) {
    try {
        await dbConnect();

        const body = await request.json();
        const { categoryId, title, content, excerpt, styles, tags, published } = body;

        // 生成 slug
        const slug = title
            .toLowerCase()
            .replace(/[^a-z0-9\u4e00-\u9fa5\s]/g, '')
            .replace(/\s+/g, '-')
            .slice(0, 50) + '-' + Date.now();

        const article = await Article.create({
            categoryId,
            title,
            slug,
            content,
            excerpt,
            styles,
            tags: tags || [],
            published: published !== false,
        });

        // 更新分类的文章数量
        if (categoryId) {
            await Category.findByIdAndUpdate(categoryId, {
                $inc: { articleCount: 1 },
            });
        }

        return NextResponse.json(article, { status: 201 });
    } catch (error) {
        console.error('创建文章失败:', error);
        return NextResponse.json({ error: '创建文章失败' }, { status: 500 });
    }
}
