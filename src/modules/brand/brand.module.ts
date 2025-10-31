import { Module } from '@nestjs/common';
import { BrandService } from './brand.service';
import { BrandController } from './brand.controller';
import { BrandModel, BrandRepository } from 'src/DB';

@Module({
  imports:[BrandModel],
  controllers: [BrandController],
  providers: [BrandService , BrandRepository],
})
export class BrandModule {}
