import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OutboundService } from './outbound.service';
import { OutboundController } from './outbound.controller';
import { OutboundTransaction } from './outbound-transaction.entity';
import { OutboundItem } from './outbound-item.entity';
import { Warehouse } from '../warehouses/warehouse.entity';
import { Product } from '../products/product.entity';
import { Stock } from '../stock/stock.entity';
import { SupplyChainLog } from '../supply-chain/supply-chain-log.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      OutboundTransaction,
      OutboundItem,
      Warehouse,
      Product,
      Stock,
      SupplyChainLog,
    ]),
  ],
  controllers: [OutboundController],
  providers: [OutboundService],
  exports: [OutboundService],
})
export class OutboundModule {}
