import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types, UpdateQuery } from "mongoose";
import { IBrand } from "../interfaces";
import slugify from "slugify";


@Schema({ timestamps: true , strictQuery: true})
export class Brand implements IBrand {
    @Prop({ type: String, required: true, unique: true, minLength: 2, maxLength: 50 })
    name: string;
    @Prop({ type: String, minLength: 2, maxLength: 50 })
    slug: string;
    @Prop({ type: String, required: true, minLength: 2, maxLength: 50 })
    slogan: string;
    // @Prop({ type: String, required: true })
    // image: string;
    @Prop({ type: Types.ObjectId, required: true, ref: 'User' })
    createdBy: Types.ObjectId;
    @Prop({ type: Types.ObjectId, ref: 'User' })
    updatedBy: Types.ObjectId;
    @Prop({type:Date})
    freezedAt?: Date;
    @Prop({type:Date})
    updatedAt?: Date;
}

const brandSchema = SchemaFactory.createForClass(Brand);
export type BrandDocument = HydratedDocument<Brand>;

export const BrandModel = MongooseModule.forFeature([{ name: Brand.name, schema: brandSchema }]);

brandSchema.pre('save', async function (next) {
    if (this.isModified('name')) {
        this.slug = slugify(this.slug)
    }
    next()
})


brandSchema.pre(['updateOne', 'findOneAndUpdate'], async function (next) {
    const update = this.getUpdate() as UpdateQuery<BrandDocument>;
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

brandSchema.pre(['findOne', 'find'], async function (next) {
    const query = this.getQuery();
    if (query.paranoId === false) {
        this.setQuery({...query})
    } else {
        this.setQuery({...query , freezedAt :{ $exists : false}})
    }

    next()
})