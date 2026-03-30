'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Search, ArrowLeft, FileText, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';

interface Article {
    _id: string;
    title: string;
    excerpt?: string;
    createdAt: string;
    views: number;
}

interface Category {
    _id: string;
    name: string;
    icon: string;
}

export default function ArticleListClient({
    categoryId,
    category,
}: {
    categoryId: string;
    category: Category;
}) {
    const [articles, setArticles] = useState<Article[]>([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const fetchArticles = useCallback(
        async (pageNum: number, searchQuery: string, reset: boolean = false) => {
            setLoading(true);
            try {
                const params = new URLSearchParams({
                    categoryId,
                    page: pageNum.toString(),
                    limit: '20',
                });
                if (searchQuery) {
                    params.set('search', searchQuery);
                }

                const res = await fetch(`/api/articles?${params}`);
                const data = await res.json();

                if (reset) {
                    setArticles(data.articles);
                } else {
                    setArticles((prev) => [...prev, ...data.articles]);
                }
                setHasMore(pageNum < data.totalPages);
            } catch (error) {
                console.error('获取文章失败:', error);
            } finally {
                setLoading(false);
            }
        },
        [categoryId]
    );

    // 初始加载
    useEffect(() => {
        fetchArticles(1, '', true);
    }, [fetchArticles]);

    // 搜索防抖
    useEffect(() => {
        const timer = setTimeout(() => {
            setPage(1);
            fetchArticles(1, search, true);
        }, 300);
        return () => clearTimeout(timer);
    }, [search, fetchArticles]);

    // 加载更多
    const loadMore = () => {
        if (!loading && hasMore) {
            const nextPage = page + 1;
            setPage(nextPage);
            fetchArticles(nextPage, search, false);
        }
    };

    // 刷新数据
    const handleRefresh = () => {
        setPage(1);
        setSearch('');
        fetchArticles(1, '', true);
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* 页头 */}
            <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-4 sticky top-0 z-10">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                        <Link
                            href="/categories"
                            className="p-2 -ml-2 text-gray-500 hover:text-gray-900 dark:hover:text-white"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                            {category.icon} {category.name}
                        </h1>
                    </div>
                    <button
                        onClick={handleRefresh}
                        disabled={loading}
                        className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors disabled:opacity-50"
                        title="刷新数据"
                    >
                        <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                </div>

                {/* 搜索框 */}
                <div className="relative">
                    <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="搜索文章标题..."
                        className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-700 border-none rounded-lg text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
            </header>

            {/* 文章列表 */}
            <main className="p-4">
                {articles.length === 0 && !loading ? (
                    <div className="text-center py-12 text-gray-500">
                        {search ? '没有找到相关文章' : '暂无文章'}
                    </div>
                ) : (
                    <ul className="space-y-3">
                        {articles.map((article) => (
                            <li key={article._id}>
                                <Link
                                    href={`/articles/${article._id}`}
                                    className="block bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow"
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                                            <FileText className="w-5 h-5 text-gray-500" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                                                {article.title}
                                            </h3>
                                            {article.excerpt && (
                                                <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                                                    {article.excerpt}
                                                </p>
                                            )}
                                            <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                                                <span>{format(new Date(article.createdAt), 'yyyy-MM-dd')}</span>
                                                <span>{article.views} 阅读</span>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}

                {/* 加载更多 */}
                {hasMore && (
                    <div className="mt-4 text-center">
                        <button
                            onClick={loadMore}
                            disabled={loading}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 disabled:opacity-50 transition-colors"
                        >
                            {loading ? '加载中...' : '加载更多'}
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
}
