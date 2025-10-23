import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { tokenName } from 'src/common/decorators';
import { TokenTypeEnum } from 'src/common/enums';
import { TokenService } from 'src/common/services';

@Injectable()
export class AuthenticationGuard implements CanActivate {
  constructor(
    private readonly tokenService: TokenService,
    private readonly reflector: Reflector
  ) { }
  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {

    const tokenType: TokenTypeEnum = this.reflector.getAllAndOverride<TokenTypeEnum>(
      tokenName,
      [context.getHandler(), // <<<  this reads the metaData on the specific method
        // context.getClass() //<<< this reads the metaData on all the class 
      ]
    ) ?? TokenTypeEnum.access

    let req: any;
    let authorization: string = '';
    switch (context.getType()) {
      case "http":
        const ctx_http = context.switchToHttp()
        req = ctx_http.getRequest()
        authorization = req.headers.authorization;
        break;

      // case "rpc":
      //   const ctx_Rpc = context.switchToRpc()
      //   break;

      // case "ws":
      //   const ctx_ws = context.switchToWs()
      //   break;

      default:
        break;
    }
    const { decoded, user } = await this.tokenService.decodedToken({ authorization, tokenType, })
    req.credentials = { decoded, user }

    return true;
  }
}
