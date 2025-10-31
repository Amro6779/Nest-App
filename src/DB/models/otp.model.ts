import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { OtpEnum } from "src/common";
import { IOtp } from "../interfaces";


@Schema({ timestamps: true })
export class Otp implements IOtp {

    @Prop({ type: String, required: true })
    code: string;

    @Prop({ type: Date, required: true })
    expiredAt: Date;

    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    createdBy: Types.ObjectId

    @Prop({ type: String, enum: OtpEnum, required: true })
    type: OtpEnum;

}

const otpSchema = SchemaFactory.createForClass(Otp);
export type otpDocument = HydratedDocument<Otp>;

otpSchema.index({ expiredAt: 1 }, { expireAfterSeconds: 0 });
export const otpModel = MongooseModule.forFeature([{ name: Otp.name, schema: otpSchema }]);