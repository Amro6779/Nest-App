import { Injectable } from "@nestjs/common";

@Injectable()
export class otpGenerator {
    constructor() { }

    otpGenerator() {
        return Math.floor(Math.random() * (999999 - 100000 + 1) + 100000)
    }
}