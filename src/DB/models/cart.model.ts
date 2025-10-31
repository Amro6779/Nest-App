import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { ICart, ICartProduct, IProduct, IUser } from "../interfaces";


@Schema({ timestamps: true, strictQuery: true })
export class CartProduct implements ICartProduct {
    @Prop({ type: Types.ObjectId, ref: "Product", required: true })
    productId: Types.ObjectId | IProduct;
    @Prop({ type: Number, required: true })
    quantity: number;
}

export const CartProductSchema = SchemaFactory.createForClass(CartProduct)
export type cartProductDocument = HydratedDocument<CartProduct>


@Schema({ timestamps: true, strictQuery: true })
export class Cart implements ICart {
    @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true })
    createdBy: Types.ObjectId | IUser;
    @Prop([CartProductSchema])
    products: CartProduct[];
}

const CartSchema = SchemaFactory.createForClass(Cart);
export type CartDocument = HydratedDocument<Cart>;

export const CartModel = MongooseModule.forFeature([{ name: Cart.name, schema: CartSchema }]);

