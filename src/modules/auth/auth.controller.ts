import { Body, Controller, Patch, Post, UseGuards } from "@nestjs/common";
import { AuthenticationService, } from "./auth.service";
import type { IUser } from "src/DB/interfaces";
import { UpdateResult } from "mongoose";
import { AuthGuard } from "./auth.guard";



@Controller("auth")
export class AuthenticationController {
    constructor(private readonly authenticationService: AuthenticationService) { }

    @Post("signup")
    async signup(@Body() body: IUser): Promise<{ message: string, result: IUser[] | undefined }> {
        const users: IUser[] | undefined = await this.authenticationService.signup(body)
        return { message: "Otp Sent ✅", result: users }
    }

    @Patch("confirm-email")
    async confirmEmail(@Body() body: IUser): Promise<{ message: string }> {
        await this.authenticationService.confirmEmail(body)
        return { message: 'Email Confirmed ✅' }
    }

    @Post("login")
    async login(@Body() body: IUser): Promise<{ message: string, result:{access_token : string} }> {
        const user:{access_token : string}  = await this.authenticationService.login(body)
        return { message: 'you are logged in ✅', result: user }
    }

    @Post("signup-gmail")
    async signupWithGmail(@Body() body:any):Promise<{message : string , result : any}>{
        const users = await this.authenticationService.signUpWithGmail(body);
        return {message: "Done" , result : users}
    }
    
    @Post("login-gmail")
    async loginWithGmail(@Body() body:any):Promise<{message : string , result : any}>{
        const users = await this.authenticationService.loginWithGmail(body);
        return {message: "Done" , result : users}
    }

    @UseGuards(AuthGuard)
    @Patch("sendForgetCode")
    async sendForgetCode(@Body() body: IUser): Promise<{ message: string }> {
        await this.authenticationService.sendForgotCode(body)

        return { message: "Done" }
    }

    @UseGuards(AuthGuard)
    @Patch("verifyForgetCode")
    async verifyForgetCode(@Body() body: IUser): Promise<{ message: string }> {
        await this.authenticationService.verifyForgotCode(body)

        return { message: "Done" }
    }

    @UseGuards(AuthGuard)
    @Patch("resetForgetCode")
    async resetForgetCode(@Body() body: IUser): Promise<{ message: string, result: UpdateResult }> {
        const password = await this.authenticationService.resetForgotCode(body)
        return { message: "Done", result: password }
    }

}