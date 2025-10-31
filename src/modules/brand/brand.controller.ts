import { Controller, Get, Post, Body, Param, Delete, Patch, UsePipes, ValidationPipe, Query } from '@nestjs/common';
import { BrandService } from './brand.service';
import { CreateBrandDto } from './dto/create-brand.dto';
import { Auth, GetAllDto, successResponse, User } from 'src/common';
import type { HUserDocument, IResponse } from 'src/DB';
import { BrandResponse, GetAllResponse } from './entities/brand.entity';
import { endPoint } from './brand.authorization';
import { BrandParamsDto, UpdateBrandDto } from './dto/update-brand.dto';
// import { UpdateBrandDto } from './dto/update-brand.dto';

@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
@Controller('brand')
export class BrandController {
  constructor(private readonly brandService: BrandService) { }

  @Auth(endPoint.create)
  @Post()
  async create(
    @User() user: HUserDocument,
    @Body() createBrandDto: CreateBrandDto): Promise<IResponse<BrandResponse>> {
    const brand = await this.brandService.create(createBrandDto, user);
    return successResponse<BrandResponse>({ statusCode: 201, data: { brand } });
  }

  @Patch(':brandId')
  async update(
    @User() user: HUserDocument,
    @Param() params: BrandParamsDto,
    @Body() updateBrandDto: UpdateBrandDto): Promise<IResponse<BrandResponse>> {
    const brand = await this.brandService.update(params.brandId, updateBrandDto, user);
    return successResponse<BrandResponse>({ data: { brand } })
  }

  @Auth(endPoint.create)
  @Delete(':brandId/freeze')
  async freeze(@Param('brandId') params: BrandParamsDto, @User() user: HUserDocument): Promise<IResponse> {
    await this.brandService.freeze(params.brandId, user);
    return successResponse()
  }

  @Auth(endPoint.create)
  @Patch(':brandId/restore')
  async restore(@Param('brandId') params: BrandParamsDto, @User() user: HUserDocument): Promise<IResponse<BrandResponse>> {
    const brand = await this.brandService.restore(params.brandId, user);
    return successResponse<BrandResponse>({ data: { brand } })
  }

  @Auth(endPoint.create)
  @Delete(':brandId')
  async remove(@Param('brandId') params: BrandParamsDto, @User() user: HUserDocument): Promise<IResponse> {
    await this.brandService.remove(params.brandId, user);
    return successResponse()
  }


  @Get()
  async findAll(@Query() query: GetAllDto): Promise<IResponse<GetAllResponse>> {
    const result = await this.brandService.findAll(query);
    return successResponse<GetAllResponse>({ data: { result } })
  }

  @Auth(endPoint.create)
  @Get('/archive')
  async findAllArchives(@Query() query: GetAllDto): Promise<IResponse<GetAllResponse>> {
    const result = await this.brandService.findAll(query, true);
    return successResponse<GetAllResponse>({ data: { result } })
  }

  @Get(':brandId')
  async findOne(@Param() params: BrandParamsDto): Promise<IResponse<BrandResponse>> {
    const brand = await this.brandService.findOne(params.brandId);
    return successResponse<BrandResponse>({ data: { brand } })
  }

  @Auth(endPoint.create)
  @Get(':brandId/archive')
  async findOneArchive(@Param() params: BrandParamsDto): Promise<IResponse<BrandResponse>> {
    const brand = this.brandService.findOne(params.brandId, true);
    return successResponse<BrandResponse>({ data: { brand } })
  }

}
