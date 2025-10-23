import { Body, Controller, Patch, Post, UseGuards, ValidationPipe } from "@nestjs/common";
import { AuthenticationService, } from "./auth.service";
import type { IUser } from "src/DB";
import { UpdateResult } from "mongoose";
import { AuthGuard } from "./auth.guard";
import { SignUpDto } from "./dto/auth.dto";
import { LoginResponse } from "./entities";


// @UsePipes(           // <<<<<< only put here when all methods need the same validation else put it before every method
//     new ValidationPipe({
//         whitelist: true,
//         forbidNonWhitelisted: true,
//     })
// )
@Controller("auth")
export class AuthenticationController {
    constructor(private readonly authenticationService: AuthenticationService) { }

    @Post("signup")
    async signup(@Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })) body: SignUpDto): Promise<{ message: string, result: IUser[] | undefined }> {
        const users = await this.authenticationService.signup(body)
        return { message: "Otp Sent ✅", result: users }
    }

    @Patch("confirm-email")
    async confirmEmail(@Body() body: SignUpDto): Promise<{ message: string }> {
        await this.authenticationService.confirmEmail(body)
        return { message: 'Email Confirmed ✅' }
    }

    @Post("login")
    async login(@Body() body: SignUpDto): Promise<LoginResponse> {
        const credentials = await this.authenticationService.login(body)
        return { message: 'you are logged in ✅', result: credentials }
    }

    @Post("signup-gmail")
    async signupWithGmail(@Body() body: any): Promise<{ message: string, result: any }> {
        const users = await this.authenticationService.signUpWithGmail(body);
        return { message: "Done", result: users }
    }

    @Post("login-gmail")
    async loginWithGmail(@Body() body: any): Promise<{ message: string, result: any }> {
        const users = await this.authenticationService.loginWithGmail(body);
        return { message: "Done", result: users }
    }

    @Patch("sendForgetCode")
    async sendForgetCode(@Body() body: IUser): Promise<{ message: string }> {
        await this.authenticationService.sendForgotCode(body)

        return { message: "Done" }
    }

    @Patch("verifyForgetCode")
    async verifyForgetCode(@Body() body: IUser): Promise<{ message: string }> {
        await this.authenticationService.verifyForgotCode(body)

        return { message: "Done" }
    }

    @Patch("resetForgetCode")
    async resetForgetCode(@Body() body: IUser): Promise<{ message: string, result: UpdateResult }> {
        const password = await this.authenticationService.resetForgotCode(body)
        return { message: "Done", result: password }
    }

}