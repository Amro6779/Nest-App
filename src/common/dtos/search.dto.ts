import { Type } from "class-transformer";
import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from "class-validator";



export class GetAllDto {
    @Type(()=>Number)
    @IsNumber()
    @IsPositive()
    @IsOptional()
    page:number;
    @Type(()=>Number)
    @IsNumber()
    @IsPositive()
    @IsOptional()
    size:number;
    @IsNotEmpty()
    @IsString()
    @IsOptional()
    search:string;
}