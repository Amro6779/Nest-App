import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { BrandRepository, CategoryRepository, ProductDocument, ProductRepository, UserRepository, type HUserDocument } from 'src/DB';
import { Types } from 'mongoose';
import { GetAllDto } from 'src/common';

@Injectable()
export class ProductService {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly categoryRepository: CategoryRepository,
    private readonly brandRepository: BrandRepository,
    private readonly userRepository: UserRepository,
  ) { }
  async create(createProductDto: CreateProductDto, user: HUserDocument): Promise<ProductDocument> {
    const { name, description, discountPercent, originalPrice, stock } = createProductDto;
    const category = await this.categoryRepository.findOne({ filter: { _id: createProductDto.category } });
    if (!category) {
      throw new NotFoundException("Fail to find matching category")
    }
    const brand = await this.brandRepository.findOne({ filter: { _id: createProductDto.brand } });
    if (!brand) {
      throw new NotFoundException("Fail to find matching brand")
    }

    const [product] = await this.productRepository.create({
      data: [{
        category: category._id,
        brand: brand._id,
        name,
        description,
        discountPercent,
        originalPrice,
        salePrice: originalPrice - originalPrice * (discountPercent / 100),
        stock,
        createdBy: user._id
      }]
    }) || []

    if (!product) {
      throw new BadRequestException("fail to create this product")
    }


    return product;
  }

  async update(productId: Types.ObjectId, updateProductDto: UpdateProductDto, user: HUserDocument): Promise<ProductDocument> {
    const product = await this.productRepository.findOne({
      filter: { _id: productId }
    })

    if (!product) {
      throw new NotFoundException("fail to find matching product")
    }


    if (updateProductDto.category) {
      const category = await this.categoryRepository.findOne({ filter: { _id: updateProductDto.category } });
      if (!category) {
        throw new NotFoundException("Fail to find matching category")
      }
      updateProductDto.category = category._id;
    }

    if (updateProductDto.brand) {
      const brand = await this.brandRepository.findOne({ filter: { _id: updateProductDto.brand } });
      if (!brand) {
        throw new NotFoundException("Fail to find matching brand")
      }
      updateProductDto.brand = brand._id;
    }

    let salePrice = product.salePrice;

    if (updateProductDto.discountPercent || updateProductDto.originalPrice) {
      const originalPrice = updateProductDto.originalPrice ?? product.originalPrice;
      const discountPercent = updateProductDto.discountPercent ?? product.discountPercent;
      const finalPrice = originalPrice - originalPrice * (discountPercent / 100);
      salePrice = finalPrice > 0 ? finalPrice : 1;
    }


    const updatedProduct = await this.productRepository.findOneAndUpdate({
      filter: { _id: productId },
      update: {
        ...updateProductDto,
        salePrice,
        createdBy: user._id,
      },
      options: {
        new: true
      }
    })

    if (!updatedProduct) {
      throw new BadRequestException("fail to update this product")
    }


    return updatedProduct;
  }

  async freeze(productId: Types.ObjectId, user: HUserDocument): Promise<string> {
    const product = await this.productRepository.findOneAndUpdate({
      filter: { _id: productId },
      update: {
        freezedAt: new Date(),
        $unset: { restoredAt: true },
        updatedBy: user._id
      },
      options: {
        new: false
      }
    })

    if (!product) {
      throw new NotFoundException("fail to find matching product instance")
    }

    return 'Done'
  }

  async restore(productId: Types.ObjectId, user: HUserDocument): Promise<ProductDocument> {
    const product = await this.productRepository.findOneAndUpdate({
      filter: { _id: productId, paranoId: false, freezedAt: { $exists: true } },
      update: {
        restoredAt: new Date(),
        $unset: { freezedAt: true },
        updatedBy: user._id
      },
      options: {
        new: false
      }
    })

    if (!product) {
      throw new NotFoundException("fail to find matching product instance")
    }

    return product;
  }

  async remove(productId: Types.ObjectId, user: HUserDocument): Promise<string> {
    const product = await this.productRepository.findOneAndDelete({
      filter: { _id: productId, paranoId: false, freezedAt: { $exists: true } },

    })

    if (!product) {
      throw new NotFoundException("fail to find matching product instance")
    }

    return 'Done'
  }

  async findAll(data: GetAllDto, archive: boolean = false): Promise<
    {
      doc_count?: number,
      pages?: number,
      currentPage?: number | undefined,
      limit?: number,
      result: ProductDocument[],
    }> {
    const { page, size, search } = data;
    const result = await this.productRepository.paginate({
      filter: {
        ...(search ? {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { slug: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
          ]
        } : {}),
        ...(archive ? { paranoId: false, freezedAt: { $exists: true } } : {})
      },
      page,
      size,
    });
    return result;
  }

  async findOne(productId: Types.ObjectId, archive: boolean = false): Promise<ProductDocument> {
    const product = await this.productRepository.findOne({
      filter: {
        _id: productId,
        ...(archive ? { paranoId: false, freezedAt: { $exists: true } } : {})
      },
    });

    if (!product) {
      throw new NotFoundException("fail to find matching product")
    }
    return product;
  }


  async addToWishList(productId: Types.ObjectId, user: HUserDocument): Promise<ProductDocument> {
    const product = await this.productRepository.findOne({
      filter: { _id: productId }
    })

    if (!product) {
      throw new NotFoundException("fail to find matching product")
    }

    await this.userRepository.updateOne({
      filter : {_id : user._id},
      update : {
        $addToSet : {
          wishList : product._id
        }
      }
    })

    return product;
  }
  async removeFromWishList(productId: Types.ObjectId, user: HUserDocument): Promise<string> {
    const product = await this.productRepository.findOne({
      filter: { _id: productId }
    })

    if (!product) {
      throw new NotFoundException("fail to find matching product")
    }

    await this.userRepository.updateOne({
      filter : {_id : user._id},
      update : {
        $pull : {
          wishList : Types.ObjectId.createFromHexString(productId as unknown as string)
        }
      }
    })

    return "Done";
  }

}
