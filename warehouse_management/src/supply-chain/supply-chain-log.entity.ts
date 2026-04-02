import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Product } from '../products/product.entity';
import { Supplier } from '../suppliers/supplier.entity';
import { Warehouse } from '../warehouses/warehouse.entity';

@Entity('supply_chain_logs')
export class SupplyChainLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  productId: string;

  @Column()
  fromEntity: string; // e.g., "supplier:uuid" or "warehouse:uuid"

  @Column()
  toEntity: string; // e.g., "warehouse:uuid" or "customer:uuid"

  @Column('int')
  quantity: number;

  @CreateDateColumn()
  timestamp: Date;

  @Column({ nullable: true })
  supplierId: string;

  @Column({ nullable: true })
  fromWarehouseId: string;

  @Column({ nullable: true })
  toWarehouseId: string;

  @ManyToOne(() => Product, (product) => product.supplyChainLogs)
  @JoinColumn({ name: 'productId' })
  product: Product;

  @ManyToOne(() => Supplier, (supplier) => supplier.supplyChainLogs, {
    nullable: true,
  })
  @JoinColumn({ name: 'supplierId' })
  supplier: Supplier;

  @ManyToOne(() => Warehouse, { nullable: true })
  @JoinColumn({ name: 'fromWarehouseId' })
  fromWarehouse: Warehouse;

  @ManyToOne(() => Warehouse, { nullable: true })
  @JoinColumn({ name: 'toWarehouseId' })
  toWarehouse: Warehouse;
}
