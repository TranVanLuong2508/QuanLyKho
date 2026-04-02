import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Warehouse } from './warehouse.entity';
import { CreateWarehouseDto } from './dto/create-warehouse.dto';
import { UpdateWarehouseDto } from './dto/update-warehouse.dto';

@Injectable()
export class WarehousesService {
  constructor(
    @InjectRepository(Warehouse)
    private warehouseRepository: Repository<Warehouse>,
  ) {}

  async create(createWarehouseDto: CreateWarehouseDto) {
    const existing = await this.warehouseRepository.findOne({
      where: { code: createWarehouseDto.code },
    });

    if (existing) {
      throw new ConflictException('Warehouse code already exists');
    }

    const warehouse = this.warehouseRepository.create(createWarehouseDto);
    return this.warehouseRepository.save(warehouse);
  }

  async findAll() {
    return this.warehouseRepository.find({
      relations: ['stocks', 'inboundTransactions', 'outboundTransactions'],
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findOne(id: string) {
    const warehouse = await this.warehouseRepository.findOne({
      where: { id },
      relations: [
        'stocks',
        'stocks.product',
        'inboundTransactions',
        'outboundTransactions',
      ],
    });

    if (!warehouse) {
      throw new NotFoundException('Warehouse not found');
    }

    return warehouse;
  }

  async update(id: string, updateWarehouseDto: UpdateWarehouseDto) {
    await this.findOne(id);

    if (updateWarehouseDto.code) {
      const existing = await this.warehouseRepository.findOne({
        where: { code: updateWarehouseDto.code },
      });

      if (existing && existing.id !== id) {
        throw new ConflictException('Warehouse code already exists');
      }
    }

    await this.warehouseRepository.update(id, updateWarehouseDto);
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.findOne(id);

    await this.warehouseRepository.delete(id);

    return { message: 'Warehouse deleted successfully' };
  }
}
