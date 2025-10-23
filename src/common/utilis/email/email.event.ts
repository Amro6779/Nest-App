import { Injectable } from "@nestjs/common";
import { OnEvent } from "@nestjs/event-emitter";
import { EmailTemplate } from "./email.template";
import { EmailService } from "./sendEmail";

export  interface IEmailConfirmEvent {
    email: string;
    otp: string;
    subject?: string;
}


@Injectable()
export class EmailListener {
    constructor(
        private emailTemplate: EmailTemplate,
        private sendEmail: EmailService,
    ) { }

    @OnEvent('sendConfirmEmail')
    async sendConfirmEmailCode(payload: IEmailConfirmEvent) {
        const {
            email,
            otp,
            subject = 'code for confirming email',
        } = payload

        try {
            const html = this.emailTemplate.emailShape({ otp });

            await this.sendEmail.sendEmail({
                from: `social-media-app <mr487680@gmail.com>`,
                to: [email],
                subject,
                text: 'confirm email code',
                html,

            })
        } catch (error) {
            console.log("failed to send the email", error);
        }
    }

    @OnEvent('resetPassword')
    async sendResetPasswordCode(payload : IEmailConfirmEvent){
        const {
            email,
            otp,
            subject = 'code for resetting password',
        } = payload

        try {
            const html = this.emailTemplate.emailShape({ otp });

            await this.sendEmail.sendEmail({
                from: `social-media-app <mr487680@gmail.com>`,
                to: [email],
                subject,
                text: 'reset password code',
                html,

            })
        } catch (error) {
            console.log("failed to send the email", error);
        }
    }
}