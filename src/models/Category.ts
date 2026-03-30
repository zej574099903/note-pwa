import mongoose, { Schema, Document, Model } from 'mongoose';

// 分类接口
export interface ICategory extends Document {
    name: string;
    icon?: string;
    description?: string;
    order: number;
    articleCount: number;
    createdAt: Date;
    updatedAt: Date;
}

// 分类 Schema
const categorySchema = new Schema<ICategory>(
    {
        name: { type: String, required: true, unique: true },
        icon: { type: String, default: '📁' },
        description: { type: String, default: '' },
        order: { type: Number, default: 0 },
        articleCount: { type: Number, default: 0 },
    },
    { timestamps: true }
);

// 创建索引
categorySchema.index({ order: 1 });
categorySchema.index({ name: 'text' });

const Category: Model<ICategory> = mongoose.models.Category || mongoose.model<ICategory>('Category', categorySchema);

export default Category;
