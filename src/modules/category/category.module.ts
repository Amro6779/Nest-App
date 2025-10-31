import { Module } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CategoryController } from './category.controller';
import { BrandModel, BrandRepository, CategoryRepository } from 'src/DB';

@Module({
  imports:[CategoryModule , BrandModel],
  controllers: [CategoryController],
  providers: [CategoryService , BrandRepository , CategoryRepository],
})
export class CategoryModule {}
