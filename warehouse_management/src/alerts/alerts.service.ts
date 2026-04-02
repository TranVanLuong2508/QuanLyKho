import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StockAlert } from './stock-alert.entity';

enum AlertType {
  LOW_STOCK = 'LOW_STOCK',
  HIGH_STOCK = 'HIGH_STOCK',
}

@Injectable()
export class AlertsService {
  constructor(
    @InjectRepository(StockAlert)
    private stockAlertRepository: Repository<StockAlert>,
  ) {}

  async findAll(isResolved?: boolean, alertType?: AlertType) {
    const where: any = {};

    if (isResolved !== undefined) {
      where.isResolved = isResolved === true;
    }

    if (alertType) {
      where.alertType = alertType;
    }

    return this.stockAlertRepository.find({
      where,
      relations: ['stock', 'stock.product', 'stock.warehouse'],
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async resolve(id: string) {
    await this.stockAlertRepository.update(id, {
      isResolved: true,
      resolvedAt: new Date(),
    });
    return this.stockAlertRepository.findOne({ where: { id } });
  }

  async getActiveAlertsCount() {
    return this.stockAlertRepository.count({
      where: {
        isResolved: false,
      },
    });
  }
}
