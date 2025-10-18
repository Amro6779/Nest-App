import { Module } from "@nestjs/common";
import { AuthenticationController } from "./auth.controller";
import { AuthenticationService } from "./auth.service";
import { User, UserSchema } from "src/DB/models";
import { MongooseModule } from "@nestjs/mongoose";
import { UserRepository } from "src/DB/repositories";
import { otpGenerator } from "src/utilis/security/otp";
import { HashingText } from "src/utilis/security/hashing.security";
import { EmailListener, EmailService, EmailTemplate } from "src/utilis/email";
import { JwtModule } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";


@Module({
    imports: [MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]), JwtModule.registerAsync({
            useFactory: async (configService: ConfigService) => ({
                secret: await configService.get('ACCESS_TOKEN_USER_SIGNATURE'),
                signOptions: { expiresIn: '30m' },
                global: true,
            }),
            inject: [ConfigService], 
        })],
    controllers: [AuthenticationController],
    providers: [AuthenticationService, UserRepository, otpGenerator, HashingText, EmailListener, EmailService, EmailTemplate]
})
export class AuthenticationModule { }