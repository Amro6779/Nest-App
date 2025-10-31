import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { BrandModel, BrandRepository, CategoryModel, CategoryRepository, ProductModel, ProductRepository } from 'src/DB';

@Module({
  imports : [ProductModel , BrandModel , CategoryModel],
  controllers: [ProductController],
  providers: [ProductService , ProductRepository , BrandRepository , CategoryRepository],
})
export class ProductModule {}
