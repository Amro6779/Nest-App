import { DataBaseRepository } from "./database.repository";
import { Product, ProductDocument as TDocument} from '../models'
import { Model } from "mongoose";
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";



@Injectable()
export class ProductRepository extends DataBaseRepository<TDocument> {
    constructor(
        @InjectModel(Product.name)
        protected override readonly model: Model<TDocument>
    ) {
        super(model)
    }
}