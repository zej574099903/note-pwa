import Link from 'next/link';
import { Plus, FileText, FolderOpen } from 'lucide-react';
import dbConnect from '@/lib/db';
import Article from '@/models/Article';
import Category from '@/models/Category';
import ArticleList from '@/components/admin/ArticleList';
import CategoryManager from '@/components/admin/CategoryManager';

export default async function AdminPage() {
    await dbConnect();

    const [articles, categories] = await Promise.all([
        Article.find()
            .sort({ createdAt: -1 })
            .populate('categoryId', 'name icon')
            .lean(),
        Category.find().sort({ order: 1 }).lean(),
    ]);

    // 转换 _id 为字符串
    const formattedArticles = articles.map((a) => ({
        _id: a._id.toString(),
        title: a.title,
        slug: a.slug,
        createdAt: a.createdAt.toISOString(),
        published: a.published,
        views: a.views,
        categoryId: a.categoryId && typeof a.categoryId === 'object' && 'name' in a.categoryId
            ? {
                name: (a.categoryId as unknown as { name: string; icon: string }).name,
                icon: (a.categoryId as unknown as { name: string; icon: string }).icon,
            }
            : undefined,
    }));

    const formattedCategories = categories.map((c) => ({
        _id: c._id.toString(),
        name: c.name,
        icon: c.icon || '📁',
        articleCount: c.articleCount,
    }));

    const totalArticles = await Article.countDocuments();
    const totalCategories = await Category.countDocuments();

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* 顶部导航 */}
            <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <Link href="/" className="text-2xl font-bold text-gray-900 dark:text-white hover:text-blue-600 transition-colors">
                        📝 Note PWA 管理
                    </Link>
                    <Link
                        href="/admin/articles/new"
                        className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-500 transition-colors font-medium text-sm"
                    >
                        <Plus className="w-4 h-4" />
                        新建文章
                    </Link>
                </div>
            </header>

            <main className="max-w-7xl mx-auto p-6">
                {/* 统计卡片 */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                                <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalArticles}</p>
                                <p className="text-sm text-gray-500">文章总数</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                                <FolderOpen className="w-5 h-5 text-green-600 dark:text-green-400" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalCategories}</p>
                                <p className="text-sm text-gray-500">分类总数</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 主内容区 */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* 文章列表 */}
                    <div className="lg:col-span-2">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">最近文章</h2>
                        <ArticleList initialArticles={formattedArticles} />
                    </div>

                    {/* 分类管理 */}
                    <div>
                        <CategoryManager initialCategories={formattedCategories} />
                    </div>
                </div>
            </main>
        </div>
    );
}
