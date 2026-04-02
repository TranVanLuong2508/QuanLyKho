import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SupplyChainLog } from './supply-chain-log.entity';

@Injectable()
export class SupplyChainService {
  constructor(
    @InjectRepository(SupplyChainLog)
    private supplyChainLogRepository: Repository<SupplyChainLog>,
  ) {}

  async findAll(productId?: string) {
    const where: any = {};

    if (productId) {
      where.productId = productId;
    }

    return this.supplyChainLogRepository.find({
      where,
      relations: ['product', 'supplier', 'fromWarehouse', 'toWarehouse'],
      order: {
        timestamp: 'DESC',
      },
    });
  }

  async getProductTimeline(productId: string) {
    return this.supplyChainLogRepository.find({
      where: { productId },
      relations: ['product', 'supplier', 'fromWarehouse', 'toWarehouse'],
      order: {
        timestamp: 'ASC',
      },
    });
  }

  async getStatistics() {
    const totalLogs = await this.supplyChainLogRepository.count();

    const recentLogs = await this.supplyChainLogRepository.find({
      take: 10,
      relations: ['product', 'supplier', 'fromWarehouse', 'toWarehouse'],
      order: {
        timestamp: 'DESC',
      },
    });

    return {
      totalLogs,
      recentLogs,
    };
  }
}
