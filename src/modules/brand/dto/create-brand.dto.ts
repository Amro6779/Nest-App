import { IsString, MaxLength, MinLength } from "class-validator";
import { IBrand } from "src/DB";

export class CreateBrandDto implements Partial<IBrand> {
    @MaxLength(50)
    @MinLength(2)
    @IsString()
    name: string;
    @MaxLength(50)
    @MinLength(2)
    @IsString()
    slogan: string
}
