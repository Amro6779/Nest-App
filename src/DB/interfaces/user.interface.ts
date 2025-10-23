import { Types } from 'mongoose';
import { genderEnum, ProviderEnum, RoleEnum } from 'src/common/enums';



export interface IUser {
    _id: Types.ObjectId;
    firstName: string;
    lastName: string;
    userName?: string;
    otp?:string;
    email: string;
    confirmEmailOtp?: string;
    confirmEmailOtpExpire?: Date;
    confirmedAt?: Date;
    password: string;
    resetPasswordOtp?: string;
    resetPasswordOtpExpires?: Date;
    gender: genderEnum;
    role: RoleEnum;
    provider: ProviderEnum;
    changeCredentialsTime?:Date;
    createdAt: Date;
    updatedAt?: Date;
}

