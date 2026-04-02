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
import { Supplier } from '../suppliers/supplier.entity';
import { User } from '../users/user.entity';
import { InboundItem } from './inbound-item.entity';

@Entity('inbound_transactions')
export class InboundTransaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  warehouseId: string;

  // Source type: SUPPLIER or TRANSFER (from another warehouse)
  @Column({ default: 'SUPPLIER' })
  sourceType: 'SUPPLIER' | 'TRANSFER';

  // For supplier source
  @Column({ nullable: true })
  supplierId: string;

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

  @ManyToOne(() => Warehouse, (warehouse) => warehouse.inboundTransactions)
  @JoinColumn({ name: 'warehouseId' })
  warehouse: Warehouse;

  @ManyToOne(() => Supplier, (supplier) => supplier.inboundTransactions, {
    nullable: true,
  })
  @JoinColumn({ name: 'supplierId' })
  supplier: Supplier;

  // For transfer source (from another warehouse)
  @Column({ nullable: true })
  sourceWarehouseId: string;

  @ManyToOne(() => Warehouse, { nullable: true })
  @JoinColumn({ name: 'sourceWarehouseId' })
  sourceWarehouse: Warehouse;

  @ManyToOne(() => User, (user) => user.inboundTransactions)
  @JoinColumn({ name: 'createdById' })
  createdBy: User;

  @OneToMany(() => InboundItem, (item) => item.inbound, { cascade: true })
  items: InboundItem[];
}
