import { DataBaseRepository } from "./database.repository";
import { Otp, otpDocument as TDocument} from '../models'
import { Model } from "mongoose";
import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";



@Injectable()
export class OtpRepository extends DataBaseRepository<TDocument> {
    constructor(
        @InjectModel(Otp.name)
        protected override readonly model: Model<TDocument>
    ) {
        super(model)
    }
}