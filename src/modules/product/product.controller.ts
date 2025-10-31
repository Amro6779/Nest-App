import { Controller, Get, Post, Body, Patch, Param, Delete, UsePipes, ValidationPipe, Query } from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductParamsDto, UpdateProductDto } from './dto/update-product.dto';
import { endPoint } from './authorization';
import { Auth, GetAllDto, GetAllResponse, successResponse, User } from 'src/common';
import { IProduct, IResponse, type HUserDocument } from 'src/DB';
import { ProductResponse } from './entities/product.entity';

@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) { }

  @Auth(endPoint.create)
  @Post()
  async create(
    @User() user: HUserDocument,
    @Body() createProductDto: CreateProductDto): Promise<IResponse<ProductResponse>> {
    const product = await this.productService.create(createProductDto, user);
    return successResponse<ProductResponse>({ statusCode: 201, data: product })
  }

  @Auth(endPoint.create)
  @Patch(':productId')
  async update(
    @User() user: HUserDocument,
    @Param() params: ProductParamsDto,
    @Body() updateProductDto: UpdateProductDto): Promise<IResponse<ProductResponse>> {
    const updatedProduct = await this.productService.update(params.productId, updateProductDto, user);
    return successResponse<ProductResponse>({ data: updatedProduct })
  }

  @Auth(endPoint.create)
  @Delete(':productId/freeze')
  async freeze(@Param('productId') params: ProductParamsDto, @User() user: HUserDocument): Promise<IResponse> {
    await this.productService.freeze(params.productId, user);
    return successResponse()
  }

  @Auth(endPoint.create)
  @Patch(':productId/restore')
  async restore(@Param('productId') params: ProductParamsDto, @User() user: HUserDocument): Promise<IResponse<ProductResponse>> {
    const product = await this.productService.restore(params.productId, user);
    return successResponse<ProductResponse>({ data: { product } })
  }

  @Auth(endPoint.create)
  @Delete(':productId')
  async remove(@Param('productId') params: ProductParamsDto, @User() user: HUserDocument): Promise<IResponse> {
    await this.productService.remove(params.productId, user);
    return successResponse()
  }


  @Get()
  async findAll(@Query() query: GetAllDto): Promise<IResponse<GetAllResponse<IProduct>>> {
    const result = await this.productService.findAll(query);
    return successResponse<GetAllResponse<IProduct>>({ data: { result } })
  }

  @Auth(endPoint.create)
  @Get('/archive')
  async findAllArchives(@Query() query: GetAllDto): Promise<IResponse<GetAllResponse<IProduct>>> {
    const result = await this.productService.findAll(query, true);
    return successResponse<GetAllResponse<IProduct>>({ data: { result } })
  }

  @Get(':productId')
  async findOne(@Param() params: ProductParamsDto): Promise<IResponse<ProductResponse>> {
    const product = await this.productService.findOne(params.productId);
    return successResponse<ProductResponse>({ data: { product } })
  }

  @Auth(endPoint.create)
  @Get(':productId/archive')
  async findOneArchive(@Param() params: ProductParamsDto): Promise<IResponse<ProductResponse>> {
    const product = this.productService.findOne(params.productId, true);
    return successResponse<ProductResponse>({ data: { product } })
  }


  @Auth(endPoint.create)
  @Patch(':productId/add-to-wishList')
  async addToWishList(
    @User() user: HUserDocument,
    @Param() params: ProductParamsDto,
  ): Promise<IResponse<ProductResponse>> {
    const updatedProduct = await this.productService.addToWishList(params.productId, user);
    return successResponse<ProductResponse>({ data: updatedProduct })
  }
  @Auth(endPoint.create)
  @Patch(':productId/remove-from-wishList')
  async removeFromWishList(
    @User() user: HUserDocument,
    @Param() params: ProductParamsDto,
  ): Promise<IResponse> {
    await this.productService.removeFromWishList(params.productId, user);
    return successResponse()
  }

}
