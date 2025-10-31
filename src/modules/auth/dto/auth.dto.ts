import { IsEmail, IsNotEmpty, IsString, IsStrongPassword, ValidateIf} from "class-validator";
import { genderEnum, IsMatched, ProviderEnum, RoleEnum } from "src/common";








export class SignUpDto {
    @IsString()
    @IsNotEmpty()
    firstName: string;
    @IsString()
    @IsNotEmpty()
    lastName: string;
    @IsEmail()
    email: string;
    confirmedAt?: Date;
    @IsStrongPassword()
    password: string;
    @ValidateIf(function (data: SignUpDto) {
        return Boolean(data.password)
    })
    // @Validate(IsMatchedPassword,
    //     { message: "password not identical with confirm password" } // <<<<< this overrides ValidatorConstraint's defaultMessage
    // )
    // @IsStrongPassword()
    @IsMatched<string>(
        ["password"],
        { message: "password not identical with confirm password" })
    confirmPassword: string;
    gender: genderEnum;
    role: RoleEnum;
    provider: ProviderEnum;
}