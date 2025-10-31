import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { CartDocument, HUserDocument, ProductRepository } from 'src/DB';
import { CartRepository } from 'src/DB/repositories/cart.repository';
import { Types } from 'mongoose';

@Injectable()
export class CartService {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly cartRepository: CartRepository,
  ) { }
  async create(createCartDto: CreateCartDto, user: HUserDocument) {
    const checkProduct = await this.productRepository.findOne({
      filter: {
        _id: createCartDto.productId,
        stock: { $gte: createCartDto.quantity }
      }
    })
    if (!checkProduct) {
      throw new NotFoundException("fail to find matching product")
    }

    const cart = await this.cartRepository.findOne({
      filter: { createdBy: user._id }
    })
    if (!cart) {
      const newCart = await this.cartRepository.create({
        data: [{
          createdBy: user._id,
          products: [{ productId: checkProduct._id, quantity: createCartDto.quantity }]
        }]
      })

      if (!newCart) {
        throw new BadRequestException("fail to create the new cart")
      }
      return newCart;
    }
    return cart;
  }

  async removeFromCart(ids: Types.ObjectId[], user: HUserDocument): Promise<CartDocument> {
    const cart = await this.cartRepository.findOneAndUpdate({
      filter: { createdBy: user._id },
      update: {
        $pull: {
          products: {
            _id: { $in: ids }
          }
        },
      }
    })
    if (!cart) {
      throw new NotFoundException("fail to find matching user cart")
    }
    return cart;
  }
  async remove( user: HUserDocument): Promise<string> {
    const cart = await this.cartRepository.deleteOne({
      filter: { createdBy: user._id },
    })
    if (!cart.deletedCount) {
      throw new NotFoundException("fail to find matching user cart")
    }
    return "Done";
  }

  async findOne(user: HUserDocument):Promise<CartDocument> {
    const cart = await this.cartRepository.findOne({
      filter : {createdBy : user._id},
      options : {
        populate : [{path : "products.productId"}]
      }
    })
    if (!cart) {
      throw new NotFoundException("fail to find this cart")
    }
    return cart
  }

}
