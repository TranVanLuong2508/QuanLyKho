import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  Unique,
  JoinColumn,
} from 'typeorm';
import { Warehouse } from '../warehouses/warehouse.entity';
import { Product } from '../products/product.entity';
import { StockAlert } from '../alerts/stock-alert.entity';

@Entity('stocks')
@Unique(['warehouseId', 'productId'])
export class Stock {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  warehouseId: string;

  @Column()
  productId: string;

  @Column({ type: 'int', default: 0 })
  quantity: number;

  @Column({ type: 'int', default: 10 })
  minThreshold: number;

  @Column({ type: 'int', default: 1000 })
  maxThreshold: number;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Warehouse, (warehouse) => warehouse.stocks)
  @JoinColumn({ name: 'warehouseId' })
  warehouse: Warehouse;

  @ManyToOne(() => Product, (product) => product.stocks)
  @JoinColumn({ name: 'productId' })
  product: Product;

  @OneToMany(() => StockAlert, (alert) => alert.stock, { cascade: true })
  alerts: StockAlert[];
}
