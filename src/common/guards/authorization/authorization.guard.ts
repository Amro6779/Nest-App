import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { roleName } from 'src/common/decorators/role.decorator';
import { RoleEnum } from 'src/common/enums';

@Injectable()
export class AuthorizationGuard implements CanActivate {
  constructor(
      private readonly reflector: Reflector
    ) { }
    canActivate(
      context: ExecutionContext,
    ): boolean{
  
      const accessRoles: RoleEnum[] = this.reflector.getAllAndOverride<RoleEnum[]>(
        roleName,
        [context.getHandler(), // <<<  this reads the metaData on the specific method
          // context.getClass() //<<< this reads the metaData on all the class 
        ]
      ) ?? []
  

      let role : RoleEnum.user = RoleEnum.user;
      switch (context.getType()) {
        case "http":
          role = context.switchToHttp().getRequest().credentials.user.role;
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

  
      return accessRoles.includes(role);
    }
}
