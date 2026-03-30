import { notFound } from 'next/navigation';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { ArrowLeft, AlertTriangle, Calendar, Eye, Tag } from 'lucide-react';
import { format } from 'date-fns';
import dbConnect from '@/lib/db';
import Article from '@/models/Article';

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function ArticleDetailPage({ params }: PageProps) {
    const { id } = await params;

    await dbConnect();

    // 获取文章并增加阅读量
    const article = await Article.findByIdAndUpdate(
        id,
        { $inc: { views: 1 } },
        { new: true }
    )
        .populate('categoryId', 'name icon')
        .lean();

    if (!article) {
        notFound();
    }

    // 提取 category 信息，安全处理分类已删除的孤立文章
    let categoryData: { _id: { toString: () => string }; name: string; icon: string } | null = null;
    try {
        if (article.categoryId && typeof article.categoryId === 'object' && 'name' in article.categoryId) {
            categoryData = article.categoryId as unknown as { _id: { toString: () => string }; name: string; icon: string };
        }
    } catch {
        categoryData = null;
    }

    const categoryId = categoryData ? categoryData._id.toString() : null;
    const category = categoryData ? { name: categoryData.name, icon: categoryData.icon } : null;


    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* 页头 */}
            <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-4 sticky top-0 z-10">
                <div className="flex items-center gap-3">
                    <Link
                        href={categoryId ? `/categories/${categoryId}` : '/categories'}
                        className="p-2 -ml-2 text-gray-500 hover:text-gray-900 dark:hover:text-white"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <h1 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-1">
                        {article.title}
                    </h1>
                </div>
            </header>

            {/* 文章内容 */}
            <main className="max-w-3xl mx-auto p-4 md:p-8">
                {/* 孤立文章提示横幅 */}
                {!category && (
                    <div className="mb-4 flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg text-amber-700 dark:text-amber-400 text-sm">
                        <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                        <span>该文章所属的分类已被删除，可前往<a href="/admin" className="underline font-medium ml-1">管理后台</a>清理此文章。</span>
                    </div>
                )}

                {/* 文章标题 */}
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-4">
                    {article.title}
                </h1>

                {/* 元信息 */}
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-6">
                    <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {format(new Date(article.createdAt), 'yyyy年MM月dd日')}
                    </span>
                    <span className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        {article.views} 次阅读
                    </span>
                    {category && (
                        <Link
                            href={`/categories/${categoryId}`}
                            className="flex items-center gap-1 hover:text-blue-600"
                        >
                            {category.icon} {category.name}
                        </Link>
                    )}
                </div>

                {/* 标签 */}
                {article.tags && article.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-6">
                        {article.tags.map((tag: string, idx: number) => (
                            <span
                                key={idx}
                                className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs rounded-full"
                            >
                                <Tag className="w-3 h-3" />
                                {tag}
                            </span>
                        ))}
                    </div>
                )}

                {/* Markdown 正文 */}
                <article
                    className="prose prose-slate dark:prose-invert max-w-none"
                    style={{
                        fontFamily: article.styles?.fontFamily || 'inherit',
                        fontSize: article.styles?.fontSize ? `${article.styles.fontSize}px` : 'inherit',
                    }}
                >
                    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                        {article.content}
                    </ReactMarkdown>
                </article>
            </main>
        </div>
    );
}
