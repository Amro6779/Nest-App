import { MongooseModule, Prop, Schema, SchemaFactory, Virtual } from '@nestjs/mongoose'
import { HydratedDocument } from "mongoose";
import { IUser } from "../interfaces/user.interface";
import { genderEnum, LanguageEnum, ProviderEnum, RoleEnum } from 'src/common/enums';



@Schema({ timestamps: true, strictQuery: true, toObject: { virtuals: true }, toJSON: { virtuals: true } })
export class User {
    @Prop({ required: true, minLength: 2, maxLength: 20, trim: true })
    firstName: string

    @Prop({ required: true, minLength: 2, maxLength: 20 })
    lastName: string

    @Virtual({
        set: function (this: HUserDocument, value: string) {
            const [firstName, lastName] = value.split(" ") || [];
            this.set({ firstName, lastName })
        },
        get: function (this: HUserDocument) {
            return `${this.firstName} ${this.lastName}`
        }
    })
    username: string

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

    @Prop({ type: String, enum: ProviderEnum, default: ProviderEnum.system })
    provider: ProviderEnum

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

    @Prop({ type: String, enum: genderEnum, default: genderEnum.male })
    gender: genderEnum

    @Prop({ type: String, enum: RoleEnum, default: RoleEnum.user })
    role: RoleEnum

    @Prop({ type: String, enum: LanguageEnum, default: LanguageEnum.EN })
    preferredLanguage: LanguageEnum
}

export type HUserDocument = HydratedDocument<IUser>;
export const UserSchema = SchemaFactory.createForClass(User);

// UserSchema.pre("save" , async function(next){
//     if (this.isModified("password")) {
//         this.password = await generateHash(this.password)
//     }
//     next()
// })

export const UserModel = MongooseModule.forFeature([{ name: User.name, schema: UserSchema }])


// export const UserModel = MongooseModule.forFeature([
//     { name: User.name,
//        useFactory(){
//             UserSchema.pre("save" , async function(next){
//     if (this.isModified("password")) {
//         this.password = await generateHash(this.password)
//     }
//     next()
// })
// return UserSchema;
//         }
//          }
// ])





