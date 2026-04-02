import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, In } from 'typeorm';
import { InboundTransaction } from './inbound-transaction.entity';
import { InboundItem } from './inbound-item.entity';
import { Warehouse } from '../warehouses/warehouse.entity';
import { Supplier } from '../suppliers/supplier.entity';
import { Product } from '../products/product.entity';
import { Stock } from '../stock/stock.entity';
import { SupplyChainLog } from '../supply-chain/supply-chain-log.entity';
import { CreateInboundDto } from './dto/create-inbound.dto';

@Injectable()
export class InboundService {
  constructor(
    @InjectRepository(InboundTransaction)
    private inboundRepository: Repository<InboundTransaction>,
    @InjectRepository(Warehouse)
    private warehouseRepository: Repository<Warehouse>,
    @InjectRepository(Supplier)
    private supplierRepository: Repository<Supplier>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
    @InjectRepository(SupplyChainLog)
    private supplyChainLogRepository: Repository<SupplyChainLog>,
    private dataSource: DataSource,
  ) {}

  async create(createInboundDto: CreateInboundDto, userId: string) {
    // Verify warehouse exists
    const warehouse = await this.warehouseRepository.findOne({
      where: { id: createInboundDto.warehouseId },
    });

    if (!warehouse) {
      throw new NotFoundException('Warehouse not found');
    }

    // Verify supplier exists
    const supplier = await this.supplierRepository.findOne({
      where: { id: createInboundDto.supplierId },
    });

    if (!supplier) {
      throw new NotFoundException('Supplier not found');
    }

    // Verify all products exist
    const productIds = createInboundDto.items.map((item) => item.productId);
    const products = await this.productRepository.find({
      where: { id: In(productIds) },
    });

    if (products.length !== productIds.length) {
      throw new BadRequestException('One or more products not found');
    }

    // Calculate total amount
    const totalAmount = createInboundDto.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );

    // Create transaction in a database transaction
    const result = await this.dataSource.transaction(async (manager) => {
      // Create inbound transaction
      const inbound = manager.create(InboundTransaction, {
        warehouseId: createInboundDto.warehouseId,
        supplierId: createInboundDto.supplierId,
        totalAmount,
        notes: createInboundDto.notes,
        createdById: userId,
      });
      await manager.save(inbound);

      // Create inbound items
      const items = createInboundDto.items.map((item) =>
        manager.create(InboundItem, {
          inboundId: inbound.id,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.quantity * item.unitPrice,
        }),
      );
      await manager.save(items);

      // Update stock for each item
      for (const item of createInboundDto.items) {
        const existingStock = await manager.findOne(Stock, {
          where: {
            warehouseId: createInboundDto.warehouseId,
            productId: item.productId,
          },
        });

        if (existingStock) {
          await manager.update(Stock, existingStock.id, {
            quantity: existingStock.quantity + item.quantity,
          });
        } else {
          const newStock = manager.create(Stock, {
            warehouseId: createInboundDto.warehouseId,
            productId: item.productId,
            quantity: item.quantity,
          });
          await manager.save(newStock);
        }
      }

      // Create supply chain logs
      for (const item of createInboundDto.items) {
        const log = manager.create(SupplyChainLog, {
          productId: item.productId,
          fromEntity: `supplier:${createInboundDto.supplierId}`,
          toEntity: `warehouse:${createInboundDto.warehouseId}`,
          quantity: item.quantity,
          supplierId: createInboundDto.supplierId,
          toWarehouseId: createInboundDto.warehouseId,
        });
        await manager.save(log);
      }

      // Load relations for return
      const savedInbound = await manager.findOne(InboundTransaction, {
        where: { id: inbound.id },
        relations: ['items', 'items.product', 'warehouse', 'supplier'],
      });

      return savedInbound;
    });

    return result;
  }

  async findAll(warehouseId?: string, supplierId?: string) {
    const where: any = {};

    if (warehouseId) {
      where.warehouseId = warehouseId;
    }

    if (supplierId) {
      where.supplierId = supplierId;
    }

    return this.inboundRepository.find({
      where,
      relations: [
        'warehouse',
        'supplier',
        'sourceWarehouse',
        'items',
        'items.product',
        'createdBy',
      ],
      select: {
        createdBy: {
          id: true,
          name: true,
          email: true,
        },
      },
      order: {
        transactionDate: 'DESC',
      },
    });
  }

  async findOne(id: string) {
    const inbound = await this.inboundRepository.findOne({
      where: { id },
      relations: [
        'warehouse',
        'supplier',
        'sourceWarehouse',
        'items',
        'items.product',
        'createdBy',
      ],
      select: {
        createdBy: {
          id: true,
          name: true,
          email: true,
        },
      },
    });

    if (!inbound) {
      throw new NotFoundException('Inbound transaction not found');
    }

    return inbound;
  }
}
