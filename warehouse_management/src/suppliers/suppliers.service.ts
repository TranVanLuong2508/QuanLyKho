import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Supplier } from './supplier.entity';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';

@Injectable()
export class SuppliersService {
  constructor(
    @InjectRepository(Supplier)
    private supplierRepository: Repository<Supplier>,
  ) {}

  async create(createSupplierDto: CreateSupplierDto) {
    const existing = await this.supplierRepository.findOne({
      where: { code: createSupplierDto.code },
    });

    if (existing) {
      throw new ConflictException('Supplier code already exists');
    }

    const supplier = this.supplierRepository.create(createSupplierDto);
    return this.supplierRepository.save(supplier);
  }

  async findAll() {
    return this.supplierRepository.find({
      relations: ['inboundTransactions'],
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findOne(id: string) {
    const supplier = await this.supplierRepository.findOne({
      where: { id },
      relations: ['inboundTransactions', 'inboundTransactions.warehouse'],
      order: {
        inboundTransactions: {
          transactionDate: 'DESC',
        },
      },
    });

    if (!supplier) {
      throw new NotFoundException('Supplier not found');
    }

    return supplier;
  }

  async update(id: string, updateSupplierDto: UpdateSupplierDto) {
    await this.findOne(id);

    if (updateSupplierDto.code) {
      const existing = await this.supplierRepository.findOne({
        where: { code: updateSupplierDto.code },
      });

      if (existing && existing.id !== id) {
        throw new ConflictException('Supplier code already exists');
      }
    }

    await this.supplierRepository.update(id, updateSupplierDto);
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.findOne(id);

    await this.supplierRepository.delete(id);

    return { message: 'Supplier deleted successfully' };
  }
}
