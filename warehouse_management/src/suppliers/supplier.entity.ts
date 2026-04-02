import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { InboundTransaction } from '../inbound/inbound-transaction.entity';
import { SupplyChainLog } from 'src/supply-chain/supply-chain-log.entity';

export enum SupplierType {
  SUPPLIER = 'SUPPLIER',
  DISTRIBUTOR = 'DISTRIBUTOR',
  SHIPPING_PARTNER = 'SHIPPING_PARTNER',
}

@Entity('suppliers')
export class Supplier {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  code: string;

  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: SupplierType,
    default: SupplierType.SUPPLIER,
  })
  type: SupplierType;

  @Column()
  contactPerson: string;

  @Column()
  phone: string;

  @Column({ nullable: true })
  email: string;

  @Column()
  address: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => InboundTransaction, (transaction) => transaction.supplier)
  inboundTransactions: InboundTransaction[];

  @OneToMany(() => SupplyChainLog, (log) => log.supplier)
  supplyChainLogs: SupplyChainLog[];
}
