import { DataBaseRepository } from "./database.repository";
import {IUser as TDocument} from '../interfaces/user.interface'
import { Model } from "mongoose";
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { User } from "../models";



@Injectable()
export class UserRepository extends DataBaseRepository<TDocument> {
    constructor(
        @InjectModel(User.name)
        protected override readonly model: Model<TDocument>
    ) {
        super(model)
    }
}