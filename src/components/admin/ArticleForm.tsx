'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import MarkdownEditor from '@/components/editor/MarkdownEditor';
import {
    ArrowLeft,
    Save,
    Loader2,
    Sparkles,
    ChevronDown,
} from 'lucide-react';
import Link from 'next/link';

interface Category {
    _id: string;
    name: string;
    icon: string;
}

interface ArticleFormProps {
    initialData?: {
        _id?: string;
        categoryId?: string;
        title?: string;
        content?: string;
        excerpt?: string;
        tags?: string[];
    };
}

export default function ArticleForm({ initialData }: ArticleFormProps) {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isExcerptLoading, setIsExcerptLoading] = useState(false);
    const [isTagsLoading, setIsTagsLoading] = useState(false);
    const [categories, setCategories] = useState<Category[]>([]);

    // 表单状态
    const [categoryId, setCategoryId] = useState(initialData?.categoryId || '');
    const [title, setTitle] = useState(initialData?.title || '');
    const [content, setContent] = useState(initialData?.content || '');
    const [excerpt, setExcerpt] = useState(initialData?.excerpt || '');
    const [tags, setTags] = useState(initialData?.tags?.join(', ') || '');

    const isEditing = !!initialData?._id;

    // 获取分类列表
    useEffect(() => {
        fetch('/api/categories')
            .then((res) => res.json())
            .then((data) => setCategories(data))
            .catch(console.error);
    }, []);

    // 提交处理
    const handleSubmit = async () => {
        if (!title.trim() || !content.trim()) {
            alert('请填写标题和内容');
            return;
        }

        setIsSubmitting(true);
        try {
            const url = isEditing ? `/api/articles/${initialData._id}` : '/api/articles';
            const method = isEditing ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    categoryId: categoryId || undefined,
                    title,
                    content,
                    excerpt,
                    tags: tags
                        .split(',')
                        .map((t) => t.trim())
                        .filter(Boolean),
                    published: true,
                }),
            });

            if (!response.ok) {
                throw new Error('保存失败');
            }

            router.push('/admin');
            router.refresh();
        } catch (error) {
            alert('保存失败: ' + (error instanceof Error ? error.message : '未知错误'));
        } finally {
            setIsSubmitting(false);
        }
    };

    // AI 生成摘要
    const handleGenerateExcerpt = async () => {
        if (!content.trim()) {
            alert('请先撰写内容');
            return;
        }
        setIsExcerptLoading(true);
        try {
            const res = await fetch('/api/ai', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'excerpt', content }),
            });
            const data = await res.json();
            if (data.result) setExcerpt(data.result);
        } catch (e) {
            console.error(e);
        } finally {
            setIsExcerptLoading(false);
        }
    };

    // AI 生成标签
    const handleGenerateTags = async () => {
        if (!content.trim()) {
            alert('请先撰写内容');
            return;
        }
        setIsTagsLoading(true);
        try {
            const res = await fetch('/api/ai', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'tags', content }),
            });
            const data = await res.json();
            if (data.result) {
                setTags(Array.isArray(data.result) ? data.result.join(', ') : data.result);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsTagsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
            {/* 顶部导航栏 */}
            <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin"
                        className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                        {isEditing ? '编辑文章' : '新建文章'}
                    </h1>
                </div>

                <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-500">{content.length} 字符</span>
                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-500 disabled:opacity-50 transition-colors font-medium text-sm"
                    >
                        {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        {isEditing ? '保存修改' : '发布文章'}
                    </button>
                </div>
            </header>

            <main className="flex-1 flex overflow-hidden">
                {/* 左侧：元数据和编辑器 */}
                <div className="flex-1 flex flex-col overflow-hidden">
                    {/* 元数据 */}
                    <div className="p-4 space-y-4 bg-white dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
                        <div className="grid grid-cols-3 gap-4">
                            {/* 标题 */}
                            <div className="col-span-2">
                                <label className="block text-xs font-medium text-gray-500 uppercase mb-1">标题</label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="输入文章标题..."
                                    className="w-full bg-transparent border-b border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:outline-none py-2 text-lg font-bold text-gray-900 dark:text-white"
                                />
                            </div>

                            {/* 分类 */}
                            <div>
                                <label className="block text-xs font-medium text-gray-500 uppercase mb-1">分类</label>
                                <div className="relative">
                                    <select
                                        value={categoryId}
                                        onChange={(e) => setCategoryId(e.target.value)}
                                        className="w-full appearance-none bg-transparent border-b border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:outline-none py-2 text-gray-900 dark:text-white pr-8"
                                    >
                                        <option value="">选择分类</option>
                                        {categories.map((cat) => (
                                            <option key={cat._id} value={cat._id}>
                                                {cat.icon} {cat.name}
                                            </option>
                                        ))}
                                    </select>
                                    <ChevronDown className="w-4 h-4 absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            {/* 摘要 */}
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-xs font-medium text-gray-500 uppercase">摘要</label>
                                    <button
                                        type="button"
                                        onClick={handleGenerateExcerpt}
                                        disabled={isExcerptLoading}
                                        className="text-[10px] text-purple-600 hover:text-purple-700 flex items-center gap-1"
                                    >
                                        {isExcerptLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                                        AI 生成
                                    </button>
                                </div>
                                <textarea
                                    value={excerpt}
                                    onChange={(e) => setExcerpt(e.target.value)}
                                    placeholder="简短描述..."
                                    rows={2}
                                    className="w-full bg-transparent border border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:outline-none p-2 text-sm text-gray-600 dark:text-gray-300 resize-none rounded"
                                />
                            </div>

                            {/* 标签 */}
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-xs font-medium text-gray-500 uppercase">标签 (逗号分隔)</label>
                                    <button
                                        type="button"
                                        onClick={handleGenerateTags}
                                        disabled={isTagsLoading}
                                        className="text-[10px] text-purple-600 hover:text-purple-700 flex items-center gap-1"
                                    >
                                        {isTagsLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                                        AI 生成
                                    </button>
                                </div>
                                <input
                                    type="text"
                                    value={tags}
                                    onChange={(e) => setTags(e.target.value)}
                                    placeholder="标签1, 标签2, 标签3"
                                    className="w-full bg-transparent border border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:outline-none p-2 text-sm text-gray-600 dark:text-gray-300 rounded"
                                />
                            </div>
                        </div>
                    </div>

                    {/* 编辑器 */}
                    <div className="flex-1 overflow-hidden">
                        <MarkdownEditor value={content} onChange={setContent} />
                    </div>
                </div>
            </main>
        </div>
    );
}
