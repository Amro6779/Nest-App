import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types, UpdateQuery } from "mongoose";
import { ICategory } from "../interfaces";
import slugify from "slugify";


@Schema({ timestamps: true , strictQuery: true , strict:true})
export class Category implements ICategory {
    @Prop({ type: String, required: true, unique: true, minLength: 2, maxLength: 50 })
    name: string;
    @Prop({ type: String, minLength: 2, maxLength: 50 })
    slug: string;
    @Prop({ type: String, minLength: 2, maxLength: 5000 })
    description: string;
    // @Prop({ type: String, required: true })
    // image: string;
    // @Prop({ type: String, required: true })
    // assetFolderId: string;

    @Prop([{type : Types.ObjectId , ref:"Brand"}])
    brands: Types.ObjectId[];
    @Prop({ type: Types.ObjectId, required: true, ref: 'User' })
    createdBy: Types.ObjectId;
    @Prop({ type: Types.ObjectId, ref: 'User' })
    updatedBy: Types.ObjectId;
    @Prop({type:Date})
    freezedAt?: Date;
    @Prop({type:Date})
    updatedAt?: Date;
}

const CategorySchema = SchemaFactory.createForClass(Category);
export type CategoryDocument = HydratedDocument<Category>;

export const CategoryModel = MongooseModule.forFeature([{ name: Category.name, schema: CategorySchema }]);

CategorySchema.pre('save', async function (next) {
    if (this.isModified('name')) {
        this.slug = slugify(this.slug)
    }
    next()
})


CategorySchema.pre(['updateOne', 'findOneAndUpdate'], async function (next) {
    const update = this.getUpdate() as UpdateQuery<CategoryDocument>;
    if (update.name) {
        this.setUpdate({ ...update, slug: slugify(update.name) })
    }

    const query = this.getQuery();
    if (query.paranoId === false) {
        this.setQuery({...query})
    } else {
        this.setQuery({...query , freezedAt :{ $exists : false}})
    }

    next()
})

CategorySchema.pre(['findOne', 'find'], async function (next) {
    const query = this.getQuery();
    if (query.paranoId === false) {
        this.setQuery({...query})
    } else {
        this.setQuery({...query , freezedAt :{ $exists : false}})
    }

    next()
})

CategorySchema.pre(['deleteOne' , 'deleteMany'] , async function (next) {
    const filter = this.getQuery();
    const CategoryModel = this.model; 
    
    const categoriesToDelete = await CategoryModel.find(filter).exec();

    if (categoriesToDelete.length > 0) {
        const categoryIds = categoriesToDelete.map(c => c._id);
        
        const MongooseRegistry = CategoryModel.base.models;
        
        // Get the Model for Products and Brands.
        const ProductModel = MongooseRegistry['Product'] as any; 
        const BrandModel = MongooseRegistry['Brand'] as any;     

        await ProductModel.deleteMany({ 
            category: { $in: categoryIds } 
        });
        
        const allBrandIds = categoriesToDelete.flatMap(c => c.brands).filter(id => id);
        if (allBrandIds.length > 0) {
            const uniqueBrandIds = [...new Set(allBrandIds.map(id => id.toString()))];

            await BrandModel.deleteMany({ 
                _id: { $in: uniqueBrandIds } 
            });
        }
    }

    next();
});