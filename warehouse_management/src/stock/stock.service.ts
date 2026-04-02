import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Stock } from './stock.entity';
import { StockAlert } from '../alerts/stock-alert.entity';
import { UpdateStockThresholdDto } from './dto/update-stock-threshold.dto';

enum AlertType {
  LOW_STOCK = 'LOW_STOCK',
  HIGH_STOCK = 'HIGH_STOCK',
}

@Injectable()
export class StockService {
  constructor(
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
    @InjectRepository(StockAlert)
    private stockAlertRepository: Repository<StockAlert>,
  ) { }

  async findAll(warehouseId?: string, productId?: string) {
    const where: any = {};

    if (warehouseId) {
      where.warehouseId = warehouseId;
    }

    if (productId) {
      where.productId = productId;
    }

    const stocks = await this.stockRepository.find({
      where,
      relations: ['warehouse', 'product', 'alerts'],
      order: {
        updatedAt: 'DESC',
      },
    });

    // Filter alerts to only unresolved ones
    stocks.forEach((stock) => {
      if (stock.alerts) {
        stock.alerts = stock.alerts.filter((alert) => !alert.isResolved);
      }
    });

    return stocks;
  }

  async findOne(id: string) {
    return this.stockRepository.findOne({
      where: { id },
      relations: ['warehouse', 'product', 'alerts'],
      order: {
        alerts: {
          createdAt: 'DESC',
        },
      },
    });
  }

  async updateThreshold(updateDto: UpdateStockThresholdDto) {
    await this.stockRepository.update(updateDto.stockId, {
      minThreshold: updateDto.minThreshold,
      maxThreshold: updateDto.maxThreshold,
    });

    const stock = await this.stockRepository.findOne({
      where: { id: updateDto.stockId },
    });

    if (!stock) {
      throw new Error('Stock not found');
    }

    // Check and create alerts if needed
    await this.checkAndCreateAlerts(stock.id);

    return stock;
  }

  async checkAndCreateAlerts(stockId: string) {
    const stock = await this.stockRepository.findOne({
      where: { id: stockId },
      relations: ['alerts'],
    });

    if (!stock) return;

    // Filter unresolved alerts
    const unresolvedAlerts =
      stock.alerts?.filter((alert) => !alert.isResolved) || [];

    // Check for low stock
    if (stock.quantity < stock.minThreshold) {
      const hasLowAlert = unresolvedAlerts.some(
        (alert) => alert.alertType === AlertType.LOW_STOCK,
      );

      if (!hasLowAlert) {
        const alert = this.stockAlertRepository.create({
          stockId: stock.id,
          alertType: AlertType.LOW_STOCK,
        });
        await this.stockAlertRepository.save(alert);
      }
    } else {
      // Resolve low stock alerts if quantity is back to normal
      const lowAlerts = unresolvedAlerts.filter(
        (alert) => alert.alertType === AlertType.LOW_STOCK,
      );
      for (const alert of lowAlerts) {
        await this.stockAlertRepository.update(alert.id, {
          isResolved: true,
          resolvedAt: new Date(),
        });
      }
    }

    // Check for high stock
    if (stock.quantity > stock.maxThreshold) {
      const hasHighAlert = unresolvedAlerts.some(
        (alert) => alert.alertType === AlertType.HIGH_STOCK,
      );

      if (!hasHighAlert) {
        const alert = this.stockAlertRepository.create({
          stockId: stock.id,
          alertType: AlertType.HIGH_STOCK,
        });
        await this.stockAlertRepository.save(alert);
      }
    } else {
      // Resolve high stock alerts if quantity is back to normal
      const highAlerts = unresolvedAlerts.filter(
        (alert) => alert.alertType === AlertType.HIGH_STOCK,
      );
      for (const alert of highAlerts) {
        await this.stockAlertRepository.update(alert.id, {
          isResolved: true,
          resolvedAt: new Date(),
        });
      }
    }
  }

  async getStockByWarehouse(warehouseId: string) {
    return this.stockRepository.find({
      where: { warehouseId },
      relations: ['product'],
    });
  }

  async getStockByProduct(productId: string) {
    return this.stockRepository.find({
      where: { productId },
      relations: ['warehouse'],
    });
  }
}
