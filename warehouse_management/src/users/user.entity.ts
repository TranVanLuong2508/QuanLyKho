import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { InboundTransaction } from 'src/inbound/inbound-transaction.entity';
import { OutboundTransaction } from '../outbound/outbound-transaction.entity';

export enum UserRole {
  WAREHOUSE_STAFF = 'WAREHOUSE_STAFF',
  WAREHOUSE_MANAGER = 'WAREHOUSE_MANAGER',
  BUSINESS_MANAGER = 'BUSINESS_MANAGER',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.WAREHOUSE_STAFF,
  })
  role: UserRole;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => InboundTransaction, (transaction) => transaction.createdBy)
  inboundTransactions: InboundTransaction[];

  @OneToMany(() => OutboundTransaction, (transaction) => transaction.createdBy)
  outboundTransactions: OutboundTransaction[];
}
