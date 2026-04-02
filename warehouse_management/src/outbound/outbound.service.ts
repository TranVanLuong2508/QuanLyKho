import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Repository,
  DataSource,
  Between,
  LessThanOrEqual,
  MoreThanOrEqual,
} from 'typeorm';
import { OutboundTransaction } from './outbound-transaction.entity';
import { OutboundItem } from './outbound-item.entity';
import { Warehouse } from '../warehouses/warehouse.entity';
import { Product } from '../products/product.entity';
import { Stock } from '../stock/stock.entity';
import { SupplyChainLog } from '../supply-chain/supply-chain-log.entity';
import { CreateOutboundDto } from './dto/create-outbound.dto';
import { FilterOutboundDto } from './dto/filter-outbound.dto';

@Injectable()
export class OutboundService {
  constructor(
    @InjectRepository(OutboundTransaction)
    private outboundRepository: Repository<OutboundTransaction>,
    @InjectRepository(Warehouse)
    private warehouseRepository: Repository<Warehouse>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
    @InjectRepository(SupplyChainLog)
    private supplyChainLogRepository: Repository<SupplyChainLog>,
    private dataSource: DataSource,
  ) {}

  async create(createOutboundDto: CreateOutboundDto, userId: string) {
    // Verify warehouse exists
    const warehouse = await this.warehouseRepository.findOne({
      where: { id: createOutboundDto.warehouseId },
    });

    if (!warehouse) {
      throw new NotFoundException('Warehouse not found');
    }

    // Verify all products exist and check stock availability
    for (const item of createOutboundDto.items) {
      const product = await this.productRepository.findOne({
        where: { id: item.productId },
      });

      if (!product) {
        throw new NotFoundException(`Product ${item.productId} not found`);
      }

      const stock = await this.stockRepository.findOne({
        where: {
          warehouseId: createOutboundDto.warehouseId,
          productId: item.productId,
        },
      });

      if (!stock || stock.quantity < item.quantity) {
        throw new BadRequestException(
          `Insufficient stock for product ${product.name}. Available: ${stock?.quantity || 0}, Requested: ${item.quantity}`,
        );
      }
    }

    // Calculate total amount
    const totalAmount = createOutboundDto.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );

    // Create transaction
    const result = await this.dataSource.transaction(async (manager) => {
      // Create outbound transaction
      const outbound = manager.create(OutboundTransaction, {
        warehouseId: createOutboundDto.warehouseId,
        destinationType: createOutboundDto.destinationType,
        destinationId: createOutboundDto.destinationId,
        totalAmount,
        notes: createOutboundDto.notes,
        createdById: userId,
      });
      await manager.save(outbound);

      // Create outbound items
      const items = createOutboundDto.items.map((item) =>
        manager.create(OutboundItem, {
          outboundId: outbound.id,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.quantity * item.unitPrice,
        }),
      );
      await manager.save(items);

      // Update stock for each item
      for (const item of createOutboundDto.items) {
        const stock = await manager.findOne(Stock, {
          where: {
            warehouseId: createOutboundDto.warehouseId,
            productId: item.productId,
          },
        });

        if (stock) {
          await manager.update(Stock, stock.id, {
            quantity: stock.quantity - item.quantity,
          });
        }
      }

      // Create supply chain logs
      for (const item of createOutboundDto.items) {
        const logData: any = {
          productId: item.productId,
          fromEntity: `warehouse:${createOutboundDto.warehouseId}`,
          toEntity: `${createOutboundDto.destinationType.toLowerCase()}:${createOutboundDto.destinationId || 'unknown'}`,
          quantity: item.quantity,
          fromWarehouseId: createOutboundDto.warehouseId,
        };

        // If transfer, set destination warehouse
        if (
          createOutboundDto.destinationType === 'TRANSFER' &&
          createOutboundDto.destinationId
        ) {
          logData.toWarehouseId = createOutboundDto.destinationId;
        }

        const log = manager.create(SupplyChainLog, logData);
        await manager.save(log);
      }

      // Load relations for return
      const savedOutbound = await manager.findOne(OutboundTransaction, {
        where: { id: outbound.id },
        relations: ['items', 'items.product', 'warehouse'],
      });

      return savedOutbound;
    });

    return result;
  }

  async findAll(filters?: FilterOutboundDto) {
    const queryBuilder = this.outboundRepository
      .createQueryBuilder('outbound')
      .leftJoinAndSelect('outbound.warehouse', 'warehouse')
      .leftJoinAndSelect('outbound.items', 'items')
      .leftJoinAndSelect('items.product', 'product')
      .leftJoinAndSelect('outbound.createdBy', 'createdBy');

    // Filter by warehouse
    if (filters?.warehouseId) {
      queryBuilder.andWhere('outbound.warehouseId = :warehouseId', {
        warehouseId: filters.warehouseId,
      });
    }

    // Filter by destination type
    if (filters?.destinationType) {
      queryBuilder.andWhere('outbound.destinationType = :destinationType', {
        destinationType: filters.destinationType,
      });
    }

    // Filter by product
    if (filters?.productId) {
      queryBuilder.andWhere('items.productId = :productId', {
        productId: filters.productId,
      });
    }

    // Filter by date range
    if (filters?.startDate && filters?.endDate) {
      queryBuilder.andWhere(
        'outbound.transactionDate BETWEEN :startDate AND :endDate',
        {
          startDate: filters.startDate,
          endDate: filters.endDate,
        },
      );
    } else if (filters?.startDate) {
      queryBuilder.andWhere('outbound.transactionDate >= :startDate', {
        startDate: filters.startDate,
      });
    } else if (filters?.endDate) {
      queryBuilder.andWhere('outbound.transactionDate <= :endDate', {
        endDate: filters.endDate,
      });
    }

    // Filter by creator
    if (filters?.createdById) {
      queryBuilder.andWhere('outbound.createdById = :createdById', {
        createdById: filters.createdById,
      });
    }

    // Select specific fields from createdBy to avoid sensitive data exposure
    queryBuilder.select([
      'outbound',
      'warehouse',
      'items',
      'product',
      'createdBy.id',
      'createdBy.name',
      'createdBy.email',
    ]);

    // Order by transaction date descending
    queryBuilder.orderBy('outbound.transactionDate', 'DESC');

    return queryBuilder.getMany();
  }

  async findOne(id: string) {
    const outbound = await this.outboundRepository.findOne({
      where: { id },
      relations: ['warehouse', 'items', 'items.product', 'createdBy'],
    });

    if (!outbound) {
      throw new NotFoundException('Outbound transaction not found');
    }

    return outbound;
  }
}
