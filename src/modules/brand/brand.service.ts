import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBrandDto } from './dto/create-brand.dto';
import { BrandDocument, BrandRepository, type HUserDocument } from 'src/DB';
import { Types } from 'mongoose';
import { GetAllDto, UpdateBrandDto } from './dto/update-brand.dto';

@Injectable()
export class BrandService {
  constructor(private readonly brandRepository: BrandRepository) { }
  async create(createBrandDto: CreateBrandDto, user: HUserDocument): Promise<BrandDocument> {
    const { name, slogan } = createBrandDto;

    const checkDuplicated = await this.brandRepository.findOne({
      filter: { name, paranoId: false }
    })
    if (checkDuplicated) {
      throw new ConflictException(checkDuplicated.freezedAt ? 'duplicated with archived brand' : 'duplicated brand name')
    }

    const [brand] = await this.brandRepository.create({ data: [{ name, slogan, createdBy: user._id }] }) || []

    if (!brand) {
      throw new BadRequestException("failed to create the brand")
    }

    return brand;
  }

  async update(brandId: Types.ObjectId, updateBrandDto: UpdateBrandDto, user: HUserDocument): Promise<BrandDocument> {
    if (updateBrandDto.name && await this.brandRepository.findOne({ filter: { name: updateBrandDto.name } })) {
      throw new ConflictException("Duplicated brand name");
    }

    const brand = await this.brandRepository.findOneAndUpdate({
      filter: { _id: brandId },
      update: {
        ...updateBrandDto,
        updatedBy: user._id
      }
    })
    if (!brand) {
      throw new NotFoundException("fail to find matching brand instance")
    }


    return brand;
  }

  async freeze(brandId: Types.ObjectId, user: HUserDocument): Promise<string> {
    const brand = await this.brandRepository.findOneAndUpdate({
      filter: { _id: brandId },
      update: {
        freezedAt: new Date(),
        $unset: { restoredAt: true },
        updatedBy: user._id
      },
      options: {
        new: false
      }
    })

    if (!brand) {
      throw new NotFoundException("fail to find matching brand instance")
    }

    return 'Done'
  }

  async restore(brandId: Types.ObjectId, user: HUserDocument): Promise<BrandDocument> {
    const brand = await this.brandRepository.findOneAndUpdate({
      filter: { _id: brandId, paranoId: false, freezedAt: { $exists: true } },
      update: {
        restoredAt: new Date(),
        $unset: { freezedAt: true },
        updatedBy: user._id
      },
      options: {
        new: false
      }
    })

    if (!brand) {
      throw new NotFoundException("fail to find matching brand instance")
    }

    return brand;
  }

  async remove(brandId: Types.ObjectId, user: HUserDocument): Promise<string> {
    const brand = await this.brandRepository.findOneAndDelete({
      filter: { _id: brandId, paranoId: false, freezedAt: { $exists: true } },

    })

    if (!brand) {
      throw new NotFoundException("fail to find matching brand instance")
    }

    return 'Done'
  }

  async findAll(data: GetAllDto, archive: boolean = false): Promise<
    {
      doc_count?: number,
      pages?: number,
      currentPage?: number | undefined,
      limit?: number,
      result: BrandDocument[],
    }> {
    const { page, size, search } = data;
    const result = await this.brandRepository.paginate({
      filter: {
        ...(search ? {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { slug: { $regex: search, $options: 'i' } },
            { slogan: { $regex: search, $options: 'i' } },
          ]
        } : {}),
        ...(archive ? { paranoId: false, freezedAt: { $exists: true } } : {})
      },
      page,
      size,
    });
    return result;
  }

  async findOne(brandId: Types.ObjectId, archive: boolean = false): Promise<BrandDocument> {
    const brand = await this.brandRepository.findOne({
      filter: {
        _id: brandId,
        ...(archive ? { paranoId: false, freezedAt: { $exists: true } } : {})
      },
    });

    if (!brand) {
      throw new NotFoundException("fail to find matching brand")
    }
    return brand;
  }




}
