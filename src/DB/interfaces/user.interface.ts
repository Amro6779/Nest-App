import { Types } from 'mongoose';

export enum genderEnum {
    male = 'male',
    female = 'female'
}

export enum RoleEnum {
    user = 'user',
    admin = 'admin'
}

export enum ProviderEnum {
    google = 'google',
    system = 'system'
}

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

