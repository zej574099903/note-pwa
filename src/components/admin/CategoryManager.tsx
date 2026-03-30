'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, Edit2, Plus, Loader2, Check, X } from 'lucide-react';

interface Category {
    _id: string;
    name: string;
    icon: string;
    articleCount: number;
}

interface CategoryManagerProps {
    initialCategories: Category[];
}

export default function CategoryManager({ initialCategories }: CategoryManagerProps) {
    const router = useRouter();
    const [categories, setCategories] = useState(initialCategories);
    const [isCreating, setIsCreating] = useState(false);
    const [newName, setNewName] = useState('');
    const [newIcon, setNewIcon] = useState('📁');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState('');
    const [editIcon, setEditIcon] = useState('');
    const [loading, setLoading] = useState(false);

    const handleCreate = async () => {
        if (!newName.trim()) return;

        setLoading(true);
        try {
            const res = await fetch('/api/categories', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newName, icon: newIcon }),
            });

            if (!res.ok) throw new Error('创建失败');

            const category = await res.json();
            setCategories([...categories, { ...category, articleCount: 0 }]);
            setNewName('');
            setNewIcon('📁');
            setIsCreating(false);
            router.refresh();
        } catch (error) {
            alert('创建分类失败');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async (id: string) => {
        setLoading(true);
        try {
            const res = await fetch(`/api/categories/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: editName, icon: editIcon }),
            });

            if (!res.ok) throw new Error('更新失败');

            setCategories(
                categories.map((c) =>
                    c._id === id ? { ...c, name: editName, icon: editIcon } : c
                )
            );
            setEditingId(null);
            router.refresh();
        } catch (error) {
            alert('更新分类失败');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('确定要删除这个分类吗？')) return;

        setLoading(true);
        try {
            const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('删除失败');

            setCategories(categories.filter((c) => c._id !== id));
            router.refresh();
        } catch (error) {
            alert('删除分类失败');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const startEdit = (category: Category) => {
        setEditingId(category._id);
        setEditName(category.name);
        setEditIcon(category.icon);
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">分类管理</h3>
                {!isCreating && (
                    <button
                        onClick={() => setIsCreating(true)}
                        className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
                    >
                        <Plus className="w-4 h-4" /> 新增
                    </button>
                )}
            </div>

            {/* 新建分类 */}
            {isCreating && (
                <div className="flex items-center gap-2 mb-4 p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <input
                        type="text"
                        value={newIcon}
                        onChange={(e) => setNewIcon(e.target.value)}
                        className="w-10 text-center bg-transparent border border-gray-300 dark:border-gray-600 rounded p-1"
                        placeholder="📁"
                    />
                    <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="分类名称"
                        className="flex-1 bg-transparent border border-gray-300 dark:border-gray-600 rounded p-1 text-gray-900 dark:text-white"
                    />
                    <button
                        onClick={handleCreate}
                        disabled={loading || !newName.trim()}
                        className="p-1 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded"
                    >
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                    </button>
                    <button
                        onClick={() => setIsCreating(false)}
                        className="p-1 text-gray-400 hover:text-gray-600"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* 分类列表 */}
            <ul className="space-y-2">
                {categories.map((category) => (
                    <li
                        key={category._id}
                        className="flex items-center gap-2 p-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors group"
                    >
                        {editingId === category._id ? (
                            <>
                                <input
                                    type="text"
                                    value={editIcon}
                                    onChange={(e) => setEditIcon(e.target.value)}
                                    className="w-10 text-center bg-transparent border border-gray-300 dark:border-gray-600 rounded p-1"
                                />
                                <input
                                    type="text"
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    className="flex-1 bg-transparent border border-gray-300 dark:border-gray-600 rounded p-1 text-gray-900 dark:text-white"
                                />
                                <button
                                    onClick={() => handleUpdate(category._id)}
                                    disabled={loading}
                                    className="p-1 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded"
                                >
                                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                                </button>
                                <button
                                    onClick={() => setEditingId(null)}
                                    className="p-1 text-gray-400 hover:text-gray-600"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </>
                        ) : (
                            <>
                                <span className="text-xl">{category.icon}</span>
                                <span className="flex-1 text-gray-900 dark:text-white">{category.name}</span>
                                <span className="text-sm text-gray-400">{category.articleCount} 篇</span>
                                <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                                    <button
                                        onClick={() => startEdit(category)}
                                        className="p-1 text-gray-400 hover:text-blue-600"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(category._id)}
                                        className="p-1 text-gray-400 hover:text-red-600"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </>
                        )}
                    </li>
                ))}
            </ul>

            {categories.length === 0 && !isCreating && (
                <p className="text-center text-gray-500 py-4">暂无分类</p>
            )}
        </div>
    );
}
