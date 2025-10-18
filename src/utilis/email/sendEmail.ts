import { Injectable } from "@nestjs/common";
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {

    async sendEmail({
        from = process.env.USER_EMAIL || "",
        to = [],
        cc = [],
        bcc = [],
        subject = "",
        text = "",
        html = ""
    }: {
        from: string;
        to: Array<string>;
        cc?: Array<string>;
        bcc?: Array<string>;
        subject: string;
        text: string;
        html: string;
    }){

        const transporter = nodemailer.createTransport({
            service :"gmail",
            auth:{user : process.env.USER_EMAIL , pass : process.env.USER_PASSWORD}
        })

        const mailOptions = {
            from : `Nest_App ${from}`,
            to,
            cc,
            bcc,
            subject,
            text,
            html,
        }

        return await transporter.sendMail(mailOptions)
    }


}