import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Product } from './product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { FilterProductDto } from './dto/filter-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async create(createProductDto: CreateProductDto) {
    const existing = await this.productRepository.findOne({
      where: { sku: createProductDto.sku },
    });

    if (existing) {
      throw new ConflictException('Product SKU already exists');
    }

    const product = this.productRepository.create(createProductDto);
    return this.productRepository.save(product);
  }

  async findAll(filterDto?: FilterProductDto) {
    const where: any = {};

    if (filterDto?.brand) {
      where.brand = Like(`%${filterDto.brand}%`);
    }

    if (filterDto?.size) {
      where.size = filterDto.size;
    }

    if (filterDto?.color) {
      where.color = Like(`%${filterDto.color}%`);
    }

    if (filterDto?.category) {
      where.category = Like(`%${filterDto.category}%`);
    }

    if (filterDto?.search) {
      // TypeORM doesn't support OR directly in where, need to use QueryBuilder
      const queryBuilder = this.productRepository
        .createQueryBuilder('product')
        .leftJoinAndSelect('product.stocks', 'stocks')
        .where('product.name ILIKE :search', {
          search: `%${filterDto.search}%`,
        })
        .orWhere('product.sku ILIKE :search', {
          search: `%${filterDto.search}%`,
        })
        .orWhere('product.brand ILIKE :search', {
          search: `%${filterDto.search}%`,
        })
        .orderBy('product.createdAt', 'DESC');

      return queryBuilder.getMany();
    }

    return this.productRepository.find({
      where,
      relations: ['stocks'],
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findOne(id: string) {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['stocks', 'stocks.warehouse'],
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    await this.findOne(id);

    if (updateProductDto.sku) {
      const existing = await this.productRepository.findOne({
        where: { sku: updateProductDto.sku },
      });

      if (existing && existing.id !== id) {
        throw new ConflictException('Product SKU already exists');
      }
    }

    await this.productRepository.update(id, updateProductDto);
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.findOne(id);

    await this.productRepository.delete(id);

    return { message: 'Product deleted successfully' };
  }

  async getCategories() {
    const products = await this.productRepository
      .createQueryBuilder('product')
      .select('DISTINCT product.category', 'category')
      .getRawMany();

    return products.map((p) => p.category);
  }

  async getBrands() {
    const products = await this.productRepository
      .createQueryBuilder('product')
      .select('DISTINCT product.brand', 'brand')
      .getRawMany();

    return products.map((p) => p.brand);
  }
}
