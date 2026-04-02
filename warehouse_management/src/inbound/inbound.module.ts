import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InboundService } from './inbound.service';
import { InboundController } from './inbound.controller';
import { InboundTransaction } from './inbound-transaction.entity';
import { InboundItem } from './inbound-item.entity';
import { Warehouse } from '../warehouses/warehouse.entity';
import { Supplier } from '../suppliers/supplier.entity';
import { Product } from '../products/product.entity';
import { Stock } from '../stock/stock.entity';
import { SupplyChainLog } from '../supply-chain/supply-chain-log.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      InboundTransaction,
      InboundItem,
      Warehouse,
      Supplier,
      Product,
      Stock,
      SupplyChainLog,
    ]),
  ],
  controllers: [InboundController],
  providers: [InboundService],
  exports: [InboundService],
})
export class InboundModule {}
