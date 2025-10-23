import { SetMetadata } from "@nestjs/common"
import { TokenTypeEnum } from "../enums"


export const tokenName = "tokenType";
export const  Token = (type : TokenTypeEnum = TokenTypeEnum.access)=>{
    return SetMetadata( tokenName, type )
}