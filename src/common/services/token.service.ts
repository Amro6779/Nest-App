import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { JwtService, JwtSignOptions, JwtVerifyOptions } from "@nestjs/jwt";
import { JwtPayload } from "jsonwebtoken";
import { RoleEnum, SignatureTokenEnum, TokenTypeEnum } from "../enums";
import { HUserDocument, TokenDocument, TokenRepository, UserRepository } from "src/DB";
import { randomUUID } from "crypto";
import { LoginCredentialsResponse } from "../entities";




@Injectable()
export class TokenService {
    constructor(
        private readonly jwtService: JwtService,
        private readonly userRepository: UserRepository,
        private readonly tokenRepository: TokenRepository,
    ) { }

    generateToken = async ({
        payload,
        options = {
            secret: process.env.ACCESS_USER_TOKEN_SIGNATURE as string,
            expiresIn: Number(process.env.ACCESS_TOKEN_EXPIRES_IN),
        }
    }: {
        payload: object,
        options?: JwtSignOptions,
    }): Promise<string> => {
        return await this.jwtService.signAsync(payload, options);
    };

    verifyToken = async ({
        token,
        options = {
            secret: process.env.ACCESS_TOKEN_USER_SIGNATURE as string
        }
    }: {
        token: string,
        options?: JwtVerifyOptions
    }): Promise<JwtPayload> => {
        return await this.jwtService.verifyAsync(token, options) as unknown as JwtPayload;
    };

    detectSignatureLevel = async (role: RoleEnum): Promise<SignatureTokenEnum> => {
        let signatureLevel: SignatureTokenEnum = SignatureTokenEnum.Bearer;

        switch (role) {
            case RoleEnum.admin:
            case RoleEnum.superAdmin:
                signatureLevel = SignatureTokenEnum.System;
                break;

            default:
                signatureLevel = SignatureTokenEnum.Bearer;
                break;
        }

        return signatureLevel;
    }

    getSignature = async (
        signatureLevel: SignatureTokenEnum
    ): Promise<{ access_signature: string; refresh_signature: string }> => {
        let signatures: { access_signature: string; refresh_signature: string } = {
            access_signature: "",
            refresh_signature: "",
        };

        switch (signatureLevel) {
            case SignatureTokenEnum.System:
                signatures.access_signature = process.env
                    .ACCESS_TOKEN_SYSTEM_SIGNATURE as string;
                signatures.refresh_signature = process.env
                    .REFRESH_TOKEN_SYSTEM_SIGNATURE as string;
                break;

            default:
                signatures.access_signature = process.env
                    .ACCESS_TOKEN_USER_SIGNATURE as string;
                signatures.refresh_signature = process.env
                    .REFRESH_TOKEN_USER_SIGNATURE as string;
                break;
        }

        return signatures;
    };

    generateLoginCredentials = async (
        user: HUserDocument
    ): Promise<LoginCredentialsResponse> => {
        const signatureLevel = await this.detectSignatureLevel(user.role)
        const signatures = await this.getSignature(signatureLevel)


        const jwtid = randomUUID();

        const access_token = await this.generateToken({
            payload: { _id: user._id },
            options: {
                secret: signatures.access_signature,
                expiresIn: Number(process.env.ACCESS_TOKEN_EXPIRES_IN),
                jwtid,
            }
        });
        const refresh_token = await this.generateToken({
            payload: { _id: user._id },
            options: {
                secret: signatures.refresh_signature,
                expiresIn: Number(process.env.REFRESH_TOKEN_EXPIRES_IN),
                jwtid,
            }
        });

        return { access_token, refresh_token };
    };

    decodedToken = async ({
        authorization,
        tokenType = TokenTypeEnum.access,
    }: {
        authorization: string;
        tokenType: TokenTypeEnum;
    }): Promise<{ user: HUserDocument; decoded: JwtPayload }> => {
        try {
            const [bearer, token] = authorization.split(" ") || [];
            if (!bearer || !token) {
                throw new UnauthorizedException("missing token parts");
            }

            const { access_signature, refresh_signature } = await this.getSignature(
                bearer === SignatureTokenEnum.Bearer
                    ? SignatureTokenEnum.Bearer
                    : SignatureTokenEnum.System
            );

            const decoded = await this.verifyToken({
                token,
                options: {
                    secret: tokenType === TokenTypeEnum.access ? access_signature : refresh_signature
                }
            });

            if (!decoded?._id || !decoded?.iat) {
                throw new BadRequestException("invalid token payload");
            }

            if (await this.tokenRepository.findOne({ filter: { jti: decoded.jti } })) {
                throw new BadRequestException("old login credential");
            }

            const user = await this.userRepository.findOne({
                filter: { _id: decoded._id },
            });

            if (!user) {
                throw new NotFoundException("not registered account");
            }

            if (user.changeCredentialsTime?.getTime() || 0 > decoded.iat * 1000) {
                throw new NotFoundException("not registered account");
            }

            return { user, decoded };
        } catch (error) {
            throw new InternalServerErrorException(error.message || "some ting went wrong");
        }
    };

    createRevokeToken = async (
        decoded: JwtPayload
    ): Promise<TokenDocument> => {
        const [result] =
            (await this.tokenRepository.create({
                data: [
                    {
                        jti: decoded.jti as string,
                        expiredAt: new Date(
                            (decoded.iat as number) +
                            Number(process.env.REFRESH_TOKEN_EXPIRES_IN)
                        ),
                        createdBy: decoded._id,
                    },
                ],
            })) || [];

        if (!result) {
            throw new BadRequestException("fail to generate revoke token");
        }
        return result;
    };

}