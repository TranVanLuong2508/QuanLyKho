import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User } from '../users/user.entity';
import { Warehouse } from '../warehouses/warehouse.entity';
import { Supplier } from '../suppliers/supplier.entity';
import { Product } from '../products/product.entity';
import { Stock } from '../stock/stock.entity';
import { InboundTransaction } from '../inbound/inbound-transaction.entity';
import { InboundItem } from '../inbound/inbound-item.entity';
import { OutboundTransaction } from '../outbound/outbound-transaction.entity';
import { OutboundItem } from '../outbound/outbound-item.entity';
import { SupplyChainLog } from '../supply-chain/supply-chain-log.entity';
import { StockAlert } from '../alerts/stock-alert.entity';
import { DatabaseSeederService } from './database-seeder.service';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get('DB_PORT', 6000),
        username: configService.get('DB_USERNAME', 'warehouse_user'),
        password: configService.get('DB_PASSWORD', 'warehouse_pass'),
        database: configService.get('DB_NAME', 'warehouse_db'),
        entities: [__dirname + '/../**/*.entity{.ts,.js}'],
        synchronize: configService.get('NODE_ENV') === 'development',
        logging: false,
      }),
    }),
    TypeOrmModule.forFeature([
      User,
      Warehouse,
      Supplier,
      Product,
      Stock,
      InboundTransaction,
      InboundItem,
      OutboundTransaction,
      OutboundItem,
      SupplyChainLog,
      StockAlert,
    ]),
  ],
  providers: [DatabaseSeederService],
  exports: [DatabaseSeederService],
})
export class DatabaseModule {}
