import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Stock } from 'src/stock/stock.entity';
import { InboundTransaction } from 'src/inbound/inbound-transaction.entity';
import { OutboundTransaction } from '../outbound/outbound-transaction.entity';

export enum WarehouseStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

@Entity('warehouses')
export class Warehouse {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  code: string;

  @Column()
  name: string;

  @Column()
  address: string;

  @Column({
    type: 'enum',
    enum: WarehouseStatus,
    default: WarehouseStatus.ACTIVE,
  })
  status: WarehouseStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Stock, (stock) => stock.warehouse)
  stocks: Stock[];

  @OneToMany(() => InboundTransaction, (transaction) => transaction.warehouse)
  inboundTransactions: InboundTransaction[];

  @OneToMany(() => OutboundTransaction, (transaction) => transaction.warehouse)
  outboundTransactions: OutboundTransaction[];
}
