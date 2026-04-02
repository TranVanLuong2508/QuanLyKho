import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { InboundTransaction } from './inbound-transaction.entity';
import { Product } from '../products/product.entity';

@Entity('inbound_items')
export class InboundItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  inboundId: string;

  @Column()
  productId: string;

  @Column('int')
  quantity: number;

  @Column('float')
  unitPrice: number;

  @Column('float')
  totalPrice: number;

  @ManyToOne(() => InboundTransaction, (inbound) => inbound.items, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'inboundId' })
  inbound: InboundTransaction;

  @ManyToOne(() => Product, (product) => product.inboundItems)
  @JoinColumn({ name: 'productId' })
  product: Product;
}
