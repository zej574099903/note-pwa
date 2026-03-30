'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    Edit, Trash2, Eye, EyeOff, Loader2,
    CheckSquare, Square, AlertTriangle,
    ChevronLeft, ChevronRight,
} from 'lucide-react';
import { format } from 'date-fns';

interface Article {
    _id: string;
    title: string;
    slug: string;
    createdAt: string;
    published: boolean;
    categoryId?: {
        name: string;
        icon: string;
    };
    views: number;
}

interface ArticleListProps {
    initialArticles: Article[];
}

const PAGE_SIZE = 20;

export default function ArticleList({ initialArticles }: ArticleListProps) {
    const router = useRouter();
    const [articles, setArticles] = useState(initialArticles);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [togglingId, setTogglingId] = useState<string | null>(null);

    // 批量管理状态
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [batchDeleting, setBatchDeleting] = useState(false);
    const [selectMode, setSelectMode] = useState(false);

    // 分页状态
    const [currentPage, setCurrentPage] = useState(1);

    // 计算孤立文章
    const orphanArticles = useMemo(() => articles.filter((a) => !a.categoryId), [articles]);
    const orphanCount = orphanArticles.length;

    // 分页数据
    const totalPages = Math.ceil(articles.length / PAGE_SIZE);
    const pagedArticles = useMemo(
        () => articles.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
        [articles, currentPage]
    );

    // 当前页全选状态
    const currentPageIds = pagedArticles.map((a) => a._id);
    const allCurrentPageSelected =
        currentPageIds.length > 0 && currentPageIds.every((id) => selectedIds.has(id));
    const someCurrentPageSelected = currentPageIds.some((id) => selectedIds.has(id));

    const toggleSelectAll = () => {
        const next = new Set(selectedIds);
        if (allCurrentPageSelected) {
            currentPageIds.forEach((id) => next.delete(id));
        } else {
            currentPageIds.forEach((id) => next.add(id));
        }
        setSelectedIds(next);
    };

    // 一键选中所有孤立文章（跨页）
    const selectAllOrphans = () => {
        const next = new Set(selectedIds);
        orphanArticles.forEach((a) => next.add(a._id));
        setSelectedIds(next);
    };

    const toggleSelect = (id: string) => {
        setSelectedIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const handleBatchDelete = async () => {
        if (selectedIds.size === 0) return;
        if (!confirm(`确定要删除选中的 ${selectedIds.size} 篇文章吗？此操作不可恢复。`)) return;

        setBatchDeleting(true);
        try {
            const res = await fetch('/api/articles/batch-delete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids: Array.from(selectedIds) }),
            });
            if (!res.ok) throw new Error('批量删除失败');

            const remaining = articles.filter((a) => !selectedIds.has(a._id));
            setArticles(remaining);
            setSelectedIds(new Set());
            setSelectMode(false);
            // 删完后如果当前页超出范围则回到最后一页
            const newTotalPages = Math.ceil(remaining.length / PAGE_SIZE);
            if (currentPage > newTotalPages) setCurrentPage(Math.max(1, newTotalPages));
            router.refresh();
        } catch (error) {
            alert('批量删除出错，请重试');
            console.error(error);
        } finally {
            setBatchDeleting(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('确定要删除这篇文章吗？')) return;

        setDeletingId(id);
        try {
            const res = await fetch(`/api/articles/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('删除失败');

            const remaining = articles.filter((a) => a._id !== id);
            setArticles(remaining);
            const newTotalPages = Math.ceil(remaining.length / PAGE_SIZE);
            if (currentPage > newTotalPages) setCurrentPage(Math.max(1, newTotalPages));
            router.refresh();
        } catch (error) {
            alert('删除出错');
            console.error(error);
        } finally {
            setDeletingId(null);
        }
    };

    const handleTogglePublish = async (article: Article) => {
        setTogglingId(article._id);
        try {
            const res = await fetch(`/api/articles/${article._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ published: !article.published }),
            });
            if (!res.ok) throw new Error('更新失败');

            setArticles(
                articles.map((a) =>
                    a._id === article._id ? { ...a, published: !a.published } : a
                )
            );
            router.refresh();
        } catch (error) {
            alert('更新状态出错');
            console.error(error);
        } finally {
            setTogglingId(null);
        }
    };

    if (articles.length === 0) {
        return (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                暂无文章，去写一篇吧！
            </div>
        );
    }

    return (
        <div>
            {/* 工具栏 */}
            <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                    {selectMode ? (
                        <>
                            {/* 当前页全选 */}
                            <button
                                onClick={toggleSelectAll}
                                className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                            >
                                {allCurrentPageSelected ? (
                                    <CheckSquare className="w-4 h-4 text-blue-600" />
                                ) : someCurrentPageSelected ? (
                                    <CheckSquare className="w-4 h-4 text-blue-400" />
                                ) : (
                                    <Square className="w-4 h-4" />
                                )}
                                本页全选
                            </button>

                            {/* 一键选中孤立文章 */}
                            {orphanCount > 0 && (
                                <button
                                    onClick={selectAllOrphans}
                                    className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 dark:hover:bg-amber-900/40 px-2 py-1 rounded-full border border-amber-200 dark:border-amber-800 transition-colors"
                                >
                                    <AlertTriangle className="w-3 h-3" />
                                    选中全部孤立文章 ({orphanCount})
                                </button>
                            )}

                            <span className="text-sm text-gray-400">
                                已选 {selectedIds.size} / {articles.length}
                            </span>
                        </>
                    ) : (
                        orphanCount > 0 && (
                            <span className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded-full">
                                <AlertTriangle className="w-3 h-3" />
                                {orphanCount} 篇文章分类已删除
                            </span>
                        )
                    )}
                </div>

                <div className="flex items-center gap-2">
                    {selectMode && selectedIds.size > 0 && (
                        <button
                            onClick={handleBatchDelete}
                            disabled={batchDeleting}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 text-white text-sm rounded-md hover:bg-red-500 disabled:opacity-60 transition-colors"
                        >
                            {batchDeleting ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                                <Trash2 className="w-3.5 h-3.5" />
                            )}
                            删除选中 ({selectedIds.size})
                        </button>
                    )}
                    <button
                        onClick={() => {
                            setSelectMode(!selectMode);
                            setSelectedIds(new Set());
                        }}
                        className={`px-3 py-1.5 text-sm rounded-md border transition-colors ${selectMode
                                ? 'bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300'
                                : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                            }`}
                    >
                        {selectMode ? '取消选择' : '批量管理'}
                    </button>
                </div>
            </div>

            {/* 文章列表 */}
            <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                    {pagedArticles.map((article) => {
                        const isOrphan = !article.categoryId;
                        const isSelected = selectedIds.has(article._id);

                        return (
                            <li
                                key={article._id}
                                onClick={() => selectMode && toggleSelect(article._id)}
                                className={`p-4 transition-colors flex items-center gap-3 group ${selectMode ? 'cursor-pointer' : ''
                                    } ${isSelected
                                        ? 'bg-blue-50 dark:bg-blue-900/20'
                                        : isOrphan
                                            ? 'bg-amber-50/50 dark:bg-amber-900/10 hover:bg-amber-50 dark:hover:bg-amber-900/20'
                                            : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'
                                    }`}
                            >
                                {/* 选择框 */}
                                {selectMode && (
                                    <div className="flex-shrink-0">
                                        {isSelected ? (
                                            <CheckSquare className="w-5 h-5 text-blue-600" />
                                        ) : (
                                            <Square className="w-5 h-5 text-gray-400" />
                                        )}
                                    </div>
                                )}

                                <div className="flex-1 min-w-0 mr-4">
                                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                                        <h3 className="text-base font-semibold text-gray-900 dark:text-white truncate">
                                            {article.title}
                                        </h3>
                                        <span
                                            className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium flex-shrink-0 ${article.published
                                                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                                    : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                                                }`}
                                        >
                                            {article.published ? '已发布' : '草稿'}
                                        </span>
                                        {isOrphan && (
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 flex-shrink-0">
                                                <AlertTriangle className="w-3 h-3" />
                                                分类已删除
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 gap-4">
                                        <span>{format(new Date(article.createdAt), 'yyyy-MM-dd')}</span>
                                        {article.categoryId ? (
                                            <span>
                                                {article.categoryId.icon} {article.categoryId.name}
                                            </span>
                                        ) : (
                                            <span className="text-amber-500">无分类</span>
                                        )}
                                        <span>{article.views} 阅读</span>
                                    </div>
                                </div>

                                {/* 操作按钮（非批量模式时显示） */}
                                {!selectMode && (
                                    <div className="flex items-center gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => handleTogglePublish(article)}
                                            disabled={!!togglingId}
                                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-full transition-colors"
                                            title={article.published ? '设为草稿' : '发布'}
                                        >
                                            {togglingId === article._id ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : article.published ? (
                                                <Eye className="w-4 h-4" />
                                            ) : (
                                                <EyeOff className="w-4 h-4" />
                                            )}
                                        </button>

                                        <Link
                                            href={`/admin/articles/${article._id}/edit`}
                                            className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-full transition-colors"
                                            title="编辑"
                                        >
                                            <Edit className="w-4 h-4" />
                                        </Link>

                                        <button
                                            onClick={() => handleDelete(article._id)}
                                            disabled={!!deletingId}
                                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                                            title="删除"
                                        >
                                            {deletingId === article._id ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : (
                                                <Trash2 className="w-4 h-4" />
                                            )}
                                        </button>
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </div>

            {/* 分页控件 */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                        第 {currentPage} / {totalPages} 页 · 共 {articles.length} 篇
                    </span>
                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="p-2 rounded-md text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>

                        {/* 页码按钮：显示首页、尾页及当前页附近 */}
                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                            .filter(
                                (p) =>
                                    p === 1 ||
                                    p === totalPages ||
                                    Math.abs(p - currentPage) <= 1
                            )
                            .reduce<(number | 'ellipsis')[]>((acc, p, idx, arr) => {
                                if (idx > 0 && p - (arr[idx - 1] as number) > 1) {
                                    acc.push('ellipsis');
                                }
                                acc.push(p);
                                return acc;
                            }, [])
                            .map((item, idx) =>
                                item === 'ellipsis' ? (
                                    <span key={`ellipsis-${idx}`} className="px-2 text-gray-400 text-sm">…</span>
                                ) : (
                                    <button
                                        key={item}
                                        onClick={() => setCurrentPage(item)}
                                        className={`min-w-[2rem] h-8 px-2 rounded-md text-sm font-medium transition-colors ${currentPage === item
                                                ? 'bg-blue-600 text-white'
                                                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                            }`}
                                    >
                                        {item}
                                    </button>
                                )
                            )}

                        <button
                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="p-2 rounded-md text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
