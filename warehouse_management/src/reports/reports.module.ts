import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { InboundTransaction } from '../inbound/inbound-transaction.entity';
import { OutboundTransaction } from '../outbound/outbound-transaction.entity';
import { Stock } from '../stock/stock.entity';
import { Warehouse } from '../warehouses/warehouse.entity';
import { Product } from '../products/product.entity';
import { Supplier } from '../suppliers/supplier.entity';
import { StockAlert } from '../alerts/stock-alert.entity';
import { InboundItem } from '../inbound/inbound-item.entity';
import { OutboundItem } from '../outbound/outbound-item.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      InboundTransaction,
      OutboundTransaction,
      Stock,
      Warehouse,
      Product,
      Supplier,
      StockAlert,
      InboundItem,
      OutboundItem,
    ]),
  ],
  controllers: [ReportsController],
  providers: [ReportsService],
  exports: [ReportsService],
})
export class ReportsModule {}
