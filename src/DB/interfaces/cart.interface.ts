import { Types } from "mongoose";
import { IUser } from "./user.interface";
import { IProduct } from "./product.interface";


export interface ICartProduct {
    productId : Types.ObjectId | IProduct;
    quantity: number
}
export interface ICart {
    _id?: Types.ObjectId;
    createdBy: Types.ObjectId | IUser;

    products: ICartProduct[]

    createdAt?: Date;
    updatedAt?: Date
}