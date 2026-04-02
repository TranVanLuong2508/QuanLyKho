import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Warehouse } from '../warehouses/warehouse.entity';
import { User } from '../users/user.entity';
import { OutboundItem } from './outbound-item.entity';

export enum DestinationType {
  SALE = 'SALE',
  PRODUCTION = 'PRODUCTION',
  TRANSFER = 'TRANSFER',
}

@Entity('outbound_transactions')
export class OutboundTransaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  warehouseId: string;

  @Column({
    type: 'enum',
    enum: DestinationType,
  })
  destinationType: DestinationType;

  @Column({ nullable: true })
  destinationId: string;

  @CreateDateColumn()
  transactionDate: Date;

  @Column('float')
  totalAmount: number;

  @Column({ nullable: true })
  notes: string;

  @Column()
  createdById: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Warehouse, (warehouse) => warehouse.outboundTransactions)
  @JoinColumn({ name: 'warehouseId' })
  warehouse: Warehouse;

  @ManyToOne(() => User, (user) => user.outboundTransactions)
  @JoinColumn({ name: 'createdById' })
  createdBy: User;

  @OneToMany(() => OutboundItem, (item) => item.outbound, { cascade: true })
  items: OutboundItem[];
}
