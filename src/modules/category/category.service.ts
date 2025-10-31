import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Types } from 'mongoose';
import { BrandRepository, CategoryDocument, CategoryRepository, HUserDocument } from 'src/DB';
import { GetAllDto } from 'src/common';

@Injectable()
export class CategoryService {
  constructor(
    private readonly categoryRepository: CategoryRepository,
    private readonly brandRepository: BrandRepository,
  ) { }
  async create(createBrandDto: CreateCategoryDto, user: HUserDocument): Promise<CategoryDocument> {
    const { name } = createBrandDto;

    const checkDuplicated = await this.categoryRepository.findOne({
      filter: { name, paranoId: false }
    })
    if (checkDuplicated) {
      throw new ConflictException(checkDuplicated.freezedAt ? 'duplicated with archived category' : 'duplicated category name')
    }

    const brands: Types.ObjectId[] = [...new Set(createBrandDto.brands || [])]
    if (brands && (await this.brandRepository.find({ filter: { _id: { $in: brands } } })).length != brands.length) {
      throw new NotFoundException("some of mentioned brands are not exists")
    }

    const [category] = await this.categoryRepository.create({
      data: [{
        ...CreateCategoryDto, createdBy: user._id, brands: brands.map(brand => {
          return Types.ObjectId.createFromHexString(brand as unknown as string)
        })
      }]
    }) || []

    if (!category) {
      throw new BadRequestException("failed to create the category")
    }

    return category;
  }

  async update(categoryId: Types.ObjectId, updateCategoryDto: UpdateCategoryDto, user: HUserDocument): Promise<CategoryDocument> {
    if (updateCategoryDto.name && await this.categoryRepository.findOne({ filter: { name: updateCategoryDto.name } })) {
      throw new ConflictException("Duplicated category name");
    }

    const brands: Types.ObjectId[] = [...new Set(updateCategoryDto.brands || [])]
    if (brands && (await this.brandRepository.find({ filter: { _id: { $in: brands } } })).length != brands.length) {
      throw new NotFoundException("some of mentioned brands are not exists")
    }

    const removeBrands = updateCategoryDto.brands ?? [];
    delete updateCategoryDto.removeBrands;

    const category = await this.categoryRepository.findOneAndUpdate({
      filter: { _id: categoryId },
      update: [
        {
          $set: {
            ...updateCategoryDto,
            updatedBy: user._id,
            brands: {
              $setUnion: [
                {
                  $setDifference: [
                    "$brands",
                    (removeBrands || []).map((brand) => {
                      return Types.ObjectId.createFromHexString(brand as unknown as string)
                    })
                  ]
                },

                brands.map((brand) => {
                  return Types.ObjectId.createFromHexString(brand as unknown as string)
                })

              ]
            }
          }
        }
      ]
    })

    if (!category) {
      throw new NotFoundException("fail to find matching category instance")
    }


    return category;
  }

  async freeze(categoryId: Types.ObjectId, user: HUserDocument): Promise<string> {
    const category = await this.categoryRepository.findOneAndUpdate({
      filter: { _id: categoryId },
      update: {
        freezedAt: new Date(),
        $unset: { restoredAt: true },
        updatedBy: user._id
      },
      options: {
        new: false
      }
    })

    if (!category) {
      throw new NotFoundException("fail to find matching category instance")
    }

    return 'Done'
  }

  async restore(categoryId: Types.ObjectId, user: HUserDocument): Promise<CategoryDocument> {
    const category = await this.categoryRepository.findOneAndUpdate({
      filter: { _id: categoryId, paranoId: false, freezedAt: { $exists: true } },
      update: {
        restoredAt: new Date(),
        $unset: { freezedAt: true },
        updatedBy: user._id
      },
      options: {
        new: false
      }
    })

    if (!category) {
      throw new NotFoundException("fail to find matching category instance")
    }

    return category;
  }

  async remove(categoryId: Types.ObjectId, user: HUserDocument): Promise<string> {
    const category = await this.categoryRepository.findOneAndDelete({
      filter: { _id: categoryId, paranoId: false, freezedAt: { $exists: true } },

    })

    if (!category) {
      throw new NotFoundException("fail to find matching category instance")
    }

    return 'Done'
  }

  async findAll(data: GetAllDto, archive: boolean = false): Promise<
    {
      doc_count?: number,
      pages?: number,
      currentPage?: number | undefined,
      limit?: number,
      result: CategoryDocument[],
    }> {
    const { page, size, search } = data;
    const result = await this.categoryRepository.paginate({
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

  async findOne(categoryId: Types.ObjectId, archive: boolean = false): Promise<CategoryDocument> {
    const category = await this.categoryRepository.findOne({
      filter: {
        _id: categoryId,
        ...(archive ? { paranoId: false, freezedAt: { $exists: true } } : {})
      },
    });

    if (!category) {
      throw new NotFoundException("fail to find matching category")
    }
    return category;
  }
}
