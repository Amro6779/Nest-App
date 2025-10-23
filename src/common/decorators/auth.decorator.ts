import { applyDecorators, UseGuards } from "@nestjs/common";
import { RoleEnum, TokenTypeEnum } from "../enums";
import { Token } from "./token.type.decorator";
import { Roles } from "./role.decorator";
import { AuthenticationGuard } from "../guards/authentication/authentication.guard";
import { AuthorizationGuard } from "../guards/authorization/authorization.guard";



export function Auth(roles:RoleEnum[] , type : TokenTypeEnum = TokenTypeEnum.access){
    return applyDecorators(
        Token(type),
        Roles(roles),
        UseGuards(AuthenticationGuard , AuthorizationGuard),

    )
}