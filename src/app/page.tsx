import Link from 'next/link';
import { FolderOpen, PenLine, Smartphone, Monitor } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Hero Section */}
      <div className="max-w-4xl mx-auto px-6 py-16 md:py-24">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            📝 Note PWA
          </h1>
          <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            简洁高效的 Markdown 笔记管理应用，支持 AI 智能辅助写作
          </p>
        </div>

        {/* 功能卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* 移动端阅读 */}
          <Link
            href="/categories"
            className="group bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all border border-gray-100 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl group-hover:scale-110 transition-transform">
                <Smartphone className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                浏览文章
              </h2>
            </div>
            <p className="text-gray-600 dark:text-gray-400">
              按分类浏览文章，支持搜索和阅读优化
            </p>
            <div className="mt-4 flex items-center gap-2 text-blue-600 dark:text-blue-400 font-medium">
              <FolderOpen className="w-4 h-4" />
              进入分类
            </div>
          </Link>

          {/* PC端管理 */}
          <Link
            href="/admin"
            className="group bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all border border-gray-100 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-600"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl group-hover:scale-110 transition-transform">
                <Monitor className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                管理后台
              </h2>
            </div>
            <p className="text-gray-600 dark:text-gray-400">
              创建和编辑文章，管理分类，AI 辅助写作
            </p>
            <div className="mt-4 flex items-center gap-2 text-purple-600 dark:text-purple-400 font-medium">
              <PenLine className="w-4 h-4" />
              开始写作
            </div>
          </Link>
        </div>

        {/* 功能介绍 */}
        <div className="text-center text-gray-500 dark:text-gray-400 text-sm">
          <p className="mb-2">✨ 特色功能</p>
          <div className="flex flex-wrap justify-center gap-4">
            <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
              Markdown 编辑
            </span>
            <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
              AI 格式整理
            </span>
            <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
              离线可用
            </span>
            <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
              响应式设计
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
