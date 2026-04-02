import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Stock } from 'src/stock/stock.entity';
import { InboundItem } from 'src/inbound/inbound-item.entity';
import { OutboundItem } from 'src/outbound/outbound-item.entity';
import { SupplyChainLog } from 'src/supply-chain/supply-chain-log.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  sku: string;

  @Column()
  name: string;

  @Column()
  brand: string;

  @Column()
  size: string;

  @Column()
  color: string;

  @Column()
  category: string;

  @Column({ default: 'Đôi' })
  unit: string;

  @Column('float')
  price: number;

  @Column({ nullable: true })
  description: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Stock, (stock) => stock.product)
  stocks: Stock[];

  @OneToMany(() => InboundItem, (item) => item.product)
  inboundItems: InboundItem[];

  @OneToMany(() => OutboundItem, (item) => item.product)
  outboundItems: OutboundItem[];

  @OneToMany(() => SupplyChainLog, (log) => log.product)
  supplyChainLogs: SupplyChainLog[];
}
