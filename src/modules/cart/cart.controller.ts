import { Controller, Get, Post, Body, Patch, Delete, UsePipes, ValidationPipe } from '@nestjs/common';
import { CartService } from './cart.service';
import { CreateCartDto } from './dto/create-cart.dto';
import { RemoveFromCartDto } from './dto/update-cart.dto';
import { Auth, RoleEnum, successResponse, User } from 'src/common';
import type { HUserDocument, IResponse } from 'src/DB';
import { CartResponse } from './entities/cart.entity';


@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) { }

  @Auth([RoleEnum.user])
  @Post()
  async create(
    @User() user: HUserDocument,
    @Body() createCartDto: CreateCartDto): Promise<IResponse<CartResponse>> {
    const cart = await this.cartService.create(createCartDto, user);
    return successResponse({ statusCode: 201, data: { cart } })
  }

  @Auth([RoleEnum.user])
  @Patch()
  async removeFromCart(
    @User() user: HUserDocument,
    @Body() removeFromCartDto: RemoveFromCartDto,
  ): Promise<IResponse<CartResponse>> {
    const cart = await this.cartService.removeFromCart(removeFromCartDto.productId, user);
    return successResponse<CartResponse>({ data: { cart } })
  }

  @Auth([RoleEnum.user])
  @Delete()
  async remove(@User() user: HUserDocument): Promise<IResponse> {
    await this.cartService.remove(user)
    return successResponse()
  }

  @Auth([RoleEnum.user])
  @Get(':id')
  async findOne(@User() user: HUserDocument):Promise<IResponse<CartResponse>> {
    const cart = await this.cartService.findOne(user);
    return successResponse<CartResponse>({ data: { cart } })
  }

}
