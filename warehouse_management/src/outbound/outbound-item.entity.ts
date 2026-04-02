import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { OutboundTransaction } from './outbound-transaction.entity';
import { Product } from '../products/product.entity';

@Entity('outbound_items')
export class OutboundItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  outboundId: string;

  @Column()
  productId: string;

  @Column('int')
  quantity: number;

  @Column('float')
  unitPrice: number;

  @Column('float')
  totalPrice: number;

  @ManyToOne(() => OutboundTransaction, (outbound) => outbound.items, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'outboundId' })
  outbound: OutboundTransaction;

  @ManyToOne(() => Product, (product) => product.outboundItems)
  @JoinColumn({ name: 'productId' })
  product: Product;
}
