import { notFound } from 'next/navigation';
import dbConnect from '@/lib/db';
import Article from '@/models/Article';
import ArticleForm from '@/components/admin/ArticleForm';

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function EditArticlePage({ params }: PageProps) {
    const { id } = await params;

    await dbConnect();
    const article = await Article.findById(id).lean();

    if (!article) {
        notFound();
    }

    const initialData = {
        _id: article._id.toString(),
        categoryId: article.categoryId?.toString(),
        title: article.title,
        content: article.content,
        excerpt: article.excerpt,
        tags: article.tags,
    };

    return <ArticleForm initialData={initialData} />;
}
