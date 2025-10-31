import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { CategoryService } from './category.service';
import { Auth, GetAllDto, GetAllResponse, successResponse, User } from 'src/common';
import {type HUserDocument, ICategory, IResponse } from 'src/DB';
import { CreateCategoryDto } from './dto/create-category.dto';
import { categoryParamsDto, UpdateCategoryDto } from './dto/update-category.dto';
import { endPoint } from './category.authorization';
import { CategoryResponse} from './entities/category.entity';


@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) { }

  @Auth(endPoint.create)
  @Post()
  async create(
    @User() user: HUserDocument,
    @Body() createCategoryDto: CreateCategoryDto): Promise<IResponse<CategoryResponse>> {
    const Category = await this.categoryService.create(createCategoryDto, user);
    return successResponse<CategoryResponse>({ statusCode: 201, data: { Category } });
  }

  @Patch(':categoryId')
  async update(
    @User() user: HUserDocument,
    @Param() params: categoryParamsDto,
    @Body() updateCategoryDto: UpdateCategoryDto): Promise<IResponse<CategoryResponse>> {
    const Category = await this.categoryService.update(params.categoryId, updateCategoryDto, user);
    return successResponse<CategoryResponse>({ data: { Category } })
  }

  @Auth(endPoint.create)
  @Delete(':categoryId/freeze')
  async freeze(@Param('categoryId') params: categoryParamsDto, @User() user: HUserDocument): Promise<IResponse> {
    await this.categoryService.freeze(params.categoryId, user);
    return successResponse()
  }

  @Auth(endPoint.create)
  @Patch(':categoryId/restore')
  async restore(@Param('categoryId') params: categoryParamsDto, @User() user: HUserDocument): Promise<IResponse<CategoryResponse>> {
    const category = await this.categoryService.restore(params.categoryId, user);
    return successResponse<CategoryResponse>({ data: { category } })
  }

  @Auth(endPoint.create)
  @Delete(':categoryId')
  async remove(@Param('categoryId') params: categoryParamsDto, @User() user: HUserDocument): Promise<IResponse> {
    await this.categoryService.remove(params.categoryId, user);
    return successResponse()
  }


  @Get()
  async findAll(@Query() query: GetAllDto): Promise<IResponse<GetAllResponse<ICategory>>> {
    const result = await this.categoryService.findAll(query);
    return successResponse<GetAllResponse>({ data: { result } })
  }

  @Auth(endPoint.create)
  @Get('/archive')
  async findAllArchives(@Query() query: GetAllDto): Promise<IResponse<GetAllResponse<ICategory>>> {
    const result = await this.categoryService.findAll(query, true);
    return successResponse<GetAllResponse>({ data: { result } })
  }

  @Get(':categoryId')
  async findOne(@Param() params: categoryParamsDto): Promise<IResponse<CategoryResponse>> {
    const category = await this.categoryService.findOne(params.categoryId);
    return successResponse<CategoryResponse>({ data: { category } })
  }

  @Auth(endPoint.create)
  @Get(':categoryId/archive')
  async findOneArchive(@Param() params: categoryParamsDto): Promise<IResponse<CategoryResponse>> {
    const category = this.categoryService.findOne(params.categoryId, true);
    return successResponse<CategoryResponse>({ data: { category } })
  }
}
