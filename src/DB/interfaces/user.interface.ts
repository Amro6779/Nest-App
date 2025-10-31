import { Types } from 'mongoose';
import { genderEnum, ProviderEnum, RoleEnum } from 'src/common/enums';
import { otpDocument } from '../models';
import { IProduct } from './product.interface';



export interface IUser {
    _id?: Types.ObjectId;
    firstName: string;
    lastName: string;
    userName?: string;
    otp?:otpDocument[];
    email: string;
    confirmEmailOtp?: string;
    confirmEmailOtpExpire?: Date;
    confirmedAt?: Date;
    password: string;
    resetPasswordOtp?: string;
    resetPasswordOtpExpires?: Date;
    wishList?:Types.ObjectId[] | IProduct[];
    gender: genderEnum;
    role: RoleEnum;
    provider: ProviderEnum;
    changeCredentialsTime?:Date;
    createdAt?: Date;
    updatedAt?: Date;
}

