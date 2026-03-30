import mongoose, { Schema, Document, Model, Types } from 'mongoose';

// 文章样式接口
export interface IArticleStyles {
    fontFamily?: string;
    fontSize?: number;
    colorTheme?: string;
}

// 文章接口
export interface IArticle extends Document {
    _id: Types.ObjectId;
    categoryId: Types.ObjectId;
    title: string;
    slug: string;
    content: string; // Markdown 内容
    excerpt?: string;
    styles?: IArticleStyles;
    tags: string[];
    published: boolean;
    views: number;
    createdAt: Date;
    updatedAt: Date;
}

// 文章 Schema
const articleSchema = new Schema<IArticle>(
    {
        categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
        title: { type: String, required: true },
        slug: { type: String, required: true, unique: true },
        content: { type: String, required: true }, // Markdown 内容
        excerpt: { type: String, default: '' },
        styles: {
            fontFamily: { type: String, default: 'system-ui' },
            fontSize: { type: Number, default: 16 },
            colorTheme: { type: String, default: 'default' },
        },
        tags: [{ type: String }],
        published: { type: Boolean, default: true },
        views: { type: Number, default: 0 },
    },
    { timestamps: true }
);

// 创建索引以支持高效搜索
articleSchema.index({ categoryId: 1, createdAt: -1 });
articleSchema.index({ title: 'text', content: 'text' }); // 全文搜索
articleSchema.index({ slug: 1 }, { unique: true });
articleSchema.index({ tags: 1 });
articleSchema.index({ published: 1, createdAt: -1 });

const Article: Model<IArticle> = mongoose.models.Article || mongoose.model<IArticle>('Article', articleSchema);

export default Article;
