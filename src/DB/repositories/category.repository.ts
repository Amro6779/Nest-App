import { DataBaseRepository } from "./database.repository";
import { Category, CategoryDocument as TDocument} from '../models'
import { Model } from "mongoose";
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";


@Injectable()
export class CategoryRepository extends DataBaseRepository<TDocument> {
    constructor(
        @InjectModel(Category.name)
        protected override readonly model: Model<TDocument>
    ) {
        super(model)
    }
}