import { DataBaseRepository } from "./database.repository";
import { Brand, BrandDocument as TDocument} from '../models'
import { Model } from "mongoose";
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";



@Injectable()
export class BrandRepository extends DataBaseRepository<TDocument> {
    constructor(
        @InjectModel(Brand.name)
        protected override readonly model: Model<TDocument>
    ) {
        super(model)
    }
}