import { Module } from "@nestjs/common";
import { AuthenticationController } from "./auth.controller";
import { AuthenticationService } from "./auth.service";
import { otpModel, OtpRepository, TokenModel, TokenRepository, UserModel } from "src/DB";
import { UserRepository } from "src/DB";
import { otpGenerator, TokenService } from "src/common";
import { HashingText } from "src/common";
import { EmailListener, EmailService, EmailTemplate } from "src/common";
import { JwtModule } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";


@Module({
    imports: [UserModel, TokenModel, otpModel, JwtModule.registerAsync({
        useFactory: async (configService: ConfigService) => ({
            secret: await configService.get('ACCESS_TOKEN_USER_SIGNATURE'),
            signOptions: { expiresIn: '30m' },
            global: true,
        }),
        inject: [ConfigService],
    })],
    controllers: [AuthenticationController],
    providers: [AuthenticationService,
        UserRepository, otpGenerator, 
        HashingText, EmailListener, 
        EmailService, EmailTemplate,
        TokenRepository, TokenService, 
        OtpRepository],
    exports: [AuthenticationService]
})
export class AuthenticationModule { }