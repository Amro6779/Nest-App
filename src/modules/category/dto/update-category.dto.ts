import { PartialType } from '@nestjs/mapped-types';
import { CreateCategoryDto } from './create-category.dto';
import { IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Validate } from "class-validator";
import { Types } from "mongoose";
import { ContainFields, MongoDbIds } from 'src/common';
import { Type } from 'class-transformer';

@ContainFields()
export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {
    @Validate(MongoDbIds)
    @IsOptional()
    removeBrands ?: Types.ObjectId[]
 }


export class categoryParamsDto {
    @IsMongoId()
    categoryId: Types.ObjectId;
}

export class GetAllDto {
    @Type(() => Number)
    @IsNumber()
    @IsPositive()
    @IsOptional()
    page: number;
    @Type(() => Number)
    @IsNumber()
    @IsPositive()
    @IsOptional()
    size: number;
    @IsNotEmpty()
    @IsString()
    @IsOptional()
    search: string;
}