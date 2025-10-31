import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { JwtService } from "@nestjs/jwt";
import { IOtp, IUser, OtpRepository } from "src/DB";
import { UserRepository } from "src/DB";
import { HashingText, LoginCredentialsResponse, OtpEnum } from "src/common";
import { OAuth2Client, type TokenPayload } from "google-auth-library";
import { otpGenerator } from "src/common";
import { SignUpDto } from "./dto/auth.dto";
import { ProviderEnum } from "src/common";


@Injectable()
export class AuthenticationService {

    constructor(
        private readonly userRepository: UserRepository,
        private readonly hashingService: HashingText,
        private readonly otpService: otpGenerator,
        private readonly otpRepository: OtpRepository,
        private emailEvent: EventEmitter2,
        private jwtService: JwtService,

    ) { }

    private async verifyGmailAccount(idToken: string): Promise<TokenPayload> {
        const client = new OAuth2Client();
        const ticket = await client.verifyIdToken({
            idToken,
            audience: process.env.WEB_CLIENT_IDS?.split(",") || [],
        });
        const payload = ticket.getPayload();
        if (!payload?.email_verified) {
            throw new BadRequestException("fail to verify the account");
        }
        return payload;
    }

    async signup(data: SignUpDto) {
        const { firstName, lastName, email, gender, password }: Partial<IUser> = data;

        const existUser = await this.userRepository.findOne({
            filter: { email }
        })

        if (existUser) {
            throw new ConflictException("this user already exists");
        }

        const otp: string = this.otpService.otpGenerator().toString();
        const otpExpire: Date = new Date(Date.now() + 2 * 60 * 1000);

        const user = await this.userRepository.create({
            data: [{
                firstName,
                lastName,
                email,
                gender,
                password: await this.hashingService.generateHash({ plainText: password }),
                // confirmEmailOtp: ,
                // confirmEmailOtpExpire: otpExpire,
                provider: ProviderEnum.system,
            }]
        })
        if (!user) {
            throw new BadRequestException('could not create the user please try again')
        }


        const otpFromRepo = await this.otpRepository.create({
            data: [{
                code: await this.hashingService.generateHash({ plainText: String(otp) }),
                expiredAt: otpExpire,
                createdBy: (user as unknown as IUser)._id,
                type: OtpEnum.ConfirmEmail
            }]
        })

        if (!otpFromRepo) {
            throw new BadRequestException("failed to create the otp number please try again later")
        }


        this.emailEvent.emit("sendConfirmEmail", { to: email, otp: (otpFromRepo as unknown as IOtp).code })


        return user;
    }

    async confirmEmail(data: SignUpDto) {
        const { email, otp }: Partial<IUser> = data;

        const user = await this.userRepository.findOne({
            filter: {
                email,
                confirmedAt: { $exists: false },
                confirmEmailOtp: { $exists: true }
            }
        })

        if (!user) {
            throw new NotFoundException("user not found")
        }

        if (! await this.hashingService.compareHash({ plainText: otp as unknown as string, hashValue: user.confirmEmailOtp as string })) {
            throw new BadRequestException("wrong otp number")
        }

        const confirmedEmail = await this.userRepository.updateOne({
            filter: { email },
            update: {
                $set: { confirmedAt: Date.now() },
                $unset: { confirmEmailOtp: 1, confirmEmailOtpExpire: 1 }
            }
        })

        return confirmedEmail
    }

    async login(data: SignUpDto): Promise<LoginCredentialsResponse> {
        const { email, password }: Partial<IUser> = data;

        const user = await this.userRepository.findOne({
            filter: { email, provider: ProviderEnum.system }
        })

        if (!user) {
            throw new NotFoundException("user not found");
        }

        if (!await this.hashingService.compareHash({ plainText: password, hashValue: user.password })) {
            throw new UnauthorizedException("wrong password please try again")
        }

        if (!user?.confirmedAt) {
            throw new BadRequestException("please verify your account first");
        }

        const credentials = { sub: user?._id, userName: user?.firstName }


        return {
            access_token: await this.jwtService.signAsync(credentials),
            refresh_token: await this.jwtService.signAsync(credentials)
        }
    }

    async sendForgotCode(data: IUser) {
        const { email }: Partial<IUser> = data;

        const user = await this.userRepository.findOne({ filter: { email } });

        if (!user) {
            throw new NotFoundException("in-valid account")
        }

        const otp: number = this.otpService.otpGenerator();
        const otpExpire = Date.now() + 2 * 60 * 1000;

        // const result = await this.userRepository.updateOne({
        //     filter: { email },
        //     update: {
        //         resetPasswordOtp: await this.hashingService.generateHash({ plainText: String(otp) }),
        //         resetPasswordOtpExpires: otpExpire,
        //     }
        // })

        // if (!result) {
        //     throw new BadRequestException("unable to send otp")
        // }

        const otpFromRepo = await this.otpRepository.create({
            data: [{
                code: await this.hashingService.generateHash({ plainText: String(otp) }),
                expiredAt: new Date(otpExpire),
                createdBy: (user as unknown as IUser)._id,
                type: OtpEnum.ResetPassword
            }]
        })

        if (!otpFromRepo) {
            throw new BadRequestException("failed to create the otp number please try again later")
        }

        this.emailEvent.emit('resetPassword', { to:email, otp:(otpFromRepo as unknown as IOtp).code });

        return ''
    }

    async verifyForgotCode(data: IUser) {
        const { email, otp } = data;

        const user = await this.userRepository.findOne({
            filter: {
                email,
                provider: ProviderEnum.system,
                confirmedAt: { $exists: true },
            }
        })

        if (!user) {
            throw new NotFoundException("invalid account Due to not registered or invalid provider or unconfirmed account")
        }

        if (!await this.hashingService.compareHash({ plainText: otp as unknown as string, hashValue: user?.resetPasswordOtp as string })) {
            throw new BadRequestException("in-valid otp")
        }

        return user;
    }

    async resetForgotCode(data: IUser) {
        const { email, otp, password } = data;

        const user = await this.userRepository.findOne({
            filter: {
                email,
                provider: ProviderEnum.system,
                confirmedAt: { $exists: true },
            }
        })

        if (!user) {
            throw new NotFoundException("invalid account Due to not registered or invalid provider or unconfirmed account")
        }

        if (!await this.hashingService.compareHash({ plainText: otp as unknown as string, hashValue: user?.resetPasswordOtp as string })) {
            throw new BadRequestException("in-valid otp")
        }

        const result = await this.userRepository.updateOne({
            filter: { email },
            update: {
                password: await this.hashingService.generateHash({ plainText: password }),
                changeCredentialsTime: new Date(),
                $unset: { resetPasswordOtp: 1 },
            }
        })

        if (!result.matchedCount) {
            throw new BadRequestException('failed to reset the password')
        }

        return result;
    }

    async signUpWithGmail(data: any) {
        const { idToken } = data;
        const { email, family_name, given_name } = await this.verifyGmailAccount(idToken);

        const user = await this.userRepository.findOne({ filter: { email } })

        if (user) {
            if (user.provider === ProviderEnum.google) {
                await this.loginWithGmail(data)
            }
            throw new ConflictException(`email exist with another provider ::: ${user.provider}`)
        }

        const newUser = await this.userRepository.create({
            data: [{
                firstName: given_name,
                lastName: family_name,
                email: email,
                confirmedAt: new Date(),
                provider: ProviderEnum.google
            }]
        })

        if (!newUser) {
            throw new BadRequestException("failed to signup with gmail please try again later")
        }

        return newUser;
    }

    async loginWithGmail(data: any) {
        const { idToken } = data;
        const { email } = await this.verifyGmailAccount(idToken);

        const user = await this.userRepository.findOne({ filter: { email, provider: ProviderEnum.google } })

        if (!user) {
            throw new NotFoundException("email dose not exist or registered with another provider")
        }

        return user;

    }
}