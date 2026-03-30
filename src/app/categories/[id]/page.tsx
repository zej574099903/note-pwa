import { notFound } from 'next/navigation';
import dbConnect from '@/lib/db';
import Category from '@/models/Category';
import ArticleListClient from './ArticleListClient';

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function CategoryArticlesPage({ params }: PageProps) {
    const { id } = await params;

    await dbConnect();
    const category = await Category.findById(id).lean();

    if (!category) {
        notFound();
    }

    return (
        <ArticleListClient
            categoryId={id}
            category={{
                _id: category._id.toString(),
                name: category.name,
                icon: category.icon || '📁',
            }}
        />
    );
}
