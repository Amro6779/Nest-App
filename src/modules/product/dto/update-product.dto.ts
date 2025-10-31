import { PartialType } from '@nestjs/mapped-types';
import { CreateProductDto } from './create-product.dto';
import { ContainFields } from 'src/common';
import { Types } from 'mongoose';
import { IsMongoId } from 'class-validator';

export class ProductParamsDto {
    @IsMongoId()
    productId: Types.ObjectId;
}

@ContainFields()
export class UpdateProductDto extends PartialType(CreateProductDto) { }

