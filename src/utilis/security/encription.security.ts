// import { Injectable } from "@nestjs/common";
// import { 
//     createCipheriv, 
//     createDecipheriv, 
//     randomBytes, 
// } from "crypto";


// @Injectable()
// export class encryptPhone {
//     private readonly algorithm = 'aes-256-gcm';
//     private readonly iv = 16;
//     private readonly secretKey: string = process.env.ENC_SECRET as string;
//     constructor() {}

//     encText({ plainText = '' }: { plainText: string }) {
//         const iv = randomBytes(this.iv);
//         const cipher = createCipheriv(this.algorithm, this.secretKey, iv);
//         const encryptedText = Buffer.concat([
//             cipher.update(plainText),
//             cipher.final()
//         ])

//         return encryptedText.toString()
//     }

//     decText({ cipherText = '' }: { cipherText: string }) {
//         const iv = randomBytes(this.iv);
//         const decipher = createDecipheriv(this.algorithm , this.secretKey , iv)
//         const decryptedText = Buffer.concat([
//             decipher.update(cipherText),
//             decipher.final()
//         ])

//         return decryptedText.toString()
//     }
// }
