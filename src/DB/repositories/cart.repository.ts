import { DataBaseRepository } from "./database.repository";
import { Cart, CartDocument as TDocument} from '../models'
import { Model } from "mongoose";
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";



@Injectable()
export class CartRepository extends DataBaseRepository<TDocument> {
    constructor(
        @InjectModel(Cart.name)
        protected override readonly model: Model<TDocument>
    ) {
        super(model)
    }
}