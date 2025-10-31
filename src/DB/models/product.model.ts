import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types, UpdateQuery } from "mongoose";
import { IProduct } from "../interfaces";
import slugify from "slugify";


@Schema({ timestamps: true, strictQuery: true })
export class Product implements IProduct {
    @Prop({ type: String, required: true, minLength: 2, maxLength: 2000 })
    name: string;
    @Prop({ type: String, minLength: 2, maxLength: 50 })
    slug: string;
    @Prop({ type: String, minLength: 2, maxLength: 50000 })
    description: string;
    // @Prop({ type: [String], required: true })
    // images: string[];

    @Prop({ type: Types.ObjectId, required: true, ref: 'Brand' })
    brand: Types.ObjectId;
    @Prop({ type: Types.ObjectId, required: true, ref: 'Category' })
    category: Types.ObjectId;
    @Prop({ type: Number, default: 0 })
    discountPercent: number;
    @Prop({ type: Number, required: true })
    originalPrice: number;
    @Prop({ type: Number, required: true })
    salePrice: number;
    @Prop({ type: Number, required: true })
    stock: number;
    @Prop({ type: Number, default: 0 })
    soledItems: number;

    @Prop({ type: Types.ObjectId, required: true, ref: 'User' })
    createdBy: Types.ObjectId;
    @Prop({ type: Types.ObjectId, ref: 'User' })
    updatedBy: Types.ObjectId;


    @Prop({ type: Date })
    freezedAt?: Date;
    @Prop({ type: Date })
    updatedAt?: Date;
}

const ProductSchema = SchemaFactory.createForClass(Product);
export type ProductDocument = HydratedDocument<Product>;

export const ProductModel = MongooseModule.forFeature([{ name: Product.name, schema: ProductSchema }]);

ProductSchema.pre('save', async function (next) {
    if (this.isModified('name')) {
        this.slug = slugify(this.slug)
    }
    next()
})


ProductSchema.pre(['updateOne', 'findOneAndUpdate'], async function (next) {
    const update = this.getUpdate() as UpdateQuery<ProductDocument>;
    if (update.name) {
        this.setUpdate({ ...update, slug: slugify(update.name) })
    }

    const query = this.getQuery();
    if (query.paranoId === false) {
        this.setQuery({ ...query })
    } else {
        this.setQuery({ ...query, freezedAt: { $exists: false } })
    }

    next()
})

ProductSchema.pre(['findOne', 'find'], async function (next) {
    const query = this.getQuery();
    if (query.paranoId === false) {
        this.setQuery({ ...query })
    } else {
        this.setQuery({ ...query, freezedAt: { $exists: false } })
    }

    next()
})