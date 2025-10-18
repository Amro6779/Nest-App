import { Prop, Schema, SchemaFactory} from '@nestjs/mongoose'
import { HydratedDocument } from "mongoose";
import {IUser ,genderEnum, ProviderEnum, RoleEnum } from "../interfaces/user.interface";


export type HUserDocument = HydratedDocument<IUser>;

@Schema({ timestamps: true, toObject: { virtuals: true }, toJSON: { virtuals: true } })
export class User {
    @Prop({ required: true, minLength: 2, maxLength: 20 })
    firstName: string

    @Prop({ required: true, minLength: 2, maxLength: 20 })
    lastName: string

    // @Virtual({
    //     set: function (this : HUserDocument , value : string){
    //         const [firstName , lastName] = value.split(" ")||[];
    //         this.set({firstName , lastName})
    //     },
    //     get: function (this: HUserDocument) {
    //         return `${this.firstName} ${this.lastName}`
    //     }
    // })
    // username:string

    @Prop({ required: true, unique: true })
    email: string
    
    @Prop()
    confirmedAt: Date

    
    @Prop({
        required: function (this: HUserDocument) {
            return this.provider === ProviderEnum.system
        }
    })
    confirmEmailOtp: string
    
    @Prop({
        required: function (this: HUserDocument) {
            return this.provider === ProviderEnum.system
        }
    })
    confirmEmailOtpExpire: Date
    
    @Prop({ enum: ProviderEnum, default: ProviderEnum.system })
    provider: string
    
    @Prop({
        required: function (this: HUserDocument) {
            return this.provider === ProviderEnum.system
        }
    })
    password: string

    @Prop()
    resetPasswordOtp: string

    @Prop()
    resetPasswordOtpExpire: Date

    @Prop({ enum: genderEnum, default: genderEnum.male })
    gender: string

    @Prop({ enum: RoleEnum, default: RoleEnum.user })
    role: string
}

export const UserSchema = SchemaFactory.createForClass(User);