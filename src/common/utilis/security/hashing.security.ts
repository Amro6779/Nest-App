import { Injectable } from '@nestjs/common';
import bcrypt from 'bcrypt';


@Injectable()
export class HashingText {
    private readonly saltRounds = process.env.SALT as string;
    constructor() { }

    async generateHash({ plainText }: { plainText: string }) {
        return bcrypt.hash(plainText, parseInt(this.saltRounds))
    }

    async compareHash({ plainText, hashValue }: { plainText: string, hashValue: string }) {
        return bcrypt.compare(plainText, hashValue)
    }
}