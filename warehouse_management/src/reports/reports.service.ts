import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThanOrEqual } from 'typeorm';
import { InboundTransaction } from '../inbound/inbound-transaction.entity';
import { OutboundTransaction } from '../outbound/outbound-transaction.entity';
import { Stock } from '../stock/stock.entity';
import { Warehouse } from '../warehouses/warehouse.entity';
import { Product } from '../products/product.entity';
import { Supplier } from '../suppliers/supplier.entity';
import { StockAlert } from '../alerts/stock-alert.entity';
import { InboundItem } from '../inbound/inbound-item.entity';
import { OutboundItem } from '../outbound/outbound-item.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(InboundTransaction)
    private inboundRepository: Repository<InboundTransaction>,
    @InjectRepository(OutboundTransaction)
    private outboundRepository: Repository<OutboundTransaction>,
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
    @InjectRepository(Warehouse)
    private warehouseRepository: Repository<Warehouse>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Supplier)
    private supplierRepository: Repository<Supplier>,
    @InjectRepository(StockAlert)
    private stockAlertRepository: Repository<StockAlert>,
    @InjectRepository(InboundItem)
    private inboundItemRepository: Repository<InboundItem>,
    @InjectRepository(OutboundItem)
    private outboundItemRepository: Repository<OutboundItem>,
  ) {}

  async getInboundOutboundReport(startDate?: Date, endDate?: Date) {
    const where: any = {};

    if (startDate && endDate) {
      where.transactionDate = Between(startDate, endDate);
    }

    const inbound = await this.inboundRepository.find({
      where,
      relations: ['items', 'items.product'],
    });

    const outbound = await this.outboundRepository.find({
      where,
      relations: ['items', 'items.product'],
    });

    const stock = await this.stockRepository.find({
      relations: ['product', 'warehouse'],
    });

    return {
      inbound,
      outbound,
      stock,
    };
  }

  async getStockByWarehouse() {
    const warehouses = await this.warehouseRepository.find({
      relations: ['stocks', 'stocks.product'],
    });

    return warehouses.map((warehouse) => ({
      warehouse: {
        id: warehouse.id,
        name: warehouse.name,
        code: warehouse.code,
      },
      totalProducts: warehouse.stocks?.length || 0,
      totalQuantity:
        warehouse.stocks?.reduce((sum, stock) => sum + stock.quantity, 0) || 0,
      stocks: warehouse.stocks || [],
    }));
  }

  async getStockByCategory() {
    const products = await this.productRepository.find({
      relations: ['stocks'],
    });

    const categoryMap = new Map<
      string,
      { quantity: number; products: number }
    >();

    products.forEach((product) => {
      const totalQuantity =
        product.stocks?.reduce((sum, stock) => sum + stock.quantity, 0) || 0;

      if (categoryMap.has(product.category)) {
        const current = categoryMap.get(product.category);
        if (current) {
          categoryMap.set(product.category, {
            quantity: current.quantity + totalQuantity,
            products: current.products + 1,
          });
        }
      } else {
        categoryMap.set(product.category, {
          quantity: totalQuantity,
          products: 1,
        });
      }
    });

    return Array.from(categoryMap.entries()).map(([category, data]) => ({
      category,
      ...data,
    }));
  }

  async getFastMovingProducts(limit: number = 10) {
    const products = await this.productRepository.find({
      relations: ['outboundItems', 'outboundItems.outbound'],
    });

    const productMovement = products.map((product) => {
      const totalSold =
        product.outboundItems?.reduce((sum, item) => sum + item.quantity, 0) ||
        0;
      return {
        product: {
          id: product.id,
          name: product.name,
          sku: product.sku,
          brand: product.brand,
          category: product.category,
        },
        totalSold,
      };
    });

    return productMovement
      .sort((a, b) => b.totalSold - a.totalSold)
      .slice(0, limit);
  }

  async getSlowMovingProducts(limit: number = 10) {
    const products = await this.productRepository.find({
      relations: ['outboundItems', 'outboundItems.outbound', 'stocks'],
    });

    const productMovement = products.map((product) => {
      const totalSold =
        product.outboundItems?.reduce((sum, item) => sum + item.quantity, 0) ||
        0;
      const totalStock =
        product.stocks?.reduce((sum, stock) => sum + stock.quantity, 0) || 0;

      return {
        product: {
          id: product.id,
          name: product.name,
          sku: product.sku,
          brand: product.brand,
          category: product.category,
        },
        totalSold,
        totalStock,
      };
    });

    return productMovement
      .filter((p) => p.totalStock > 0)
      .sort((a, b) => a.totalSold - b.totalSold)
      .slice(0, limit);
  }

  async getDashboardStats() {
    const totalProducts = await this.productRepository.count();
    const totalWarehouses = await this.warehouseRepository.count();
    const totalSuppliers = await this.supplierRepository.count();
    const activeAlerts = await this.stockAlertRepository.count({
      where: { isResolved: false },
    });

    const stocks = await this.stockRepository.find();
    const totalStock = stocks.reduce((sum, stock) => sum + stock.quantity, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const inboundToday = await this.inboundRepository.count({
      where: {
        transactionDate: MoreThanOrEqual(today),
      },
    });

    const outboundToday = await this.outboundRepository.count({
      where: {
        transactionDate: MoreThanOrEqual(today),
      },
    });

    return {
      totalProducts,
      totalWarehouses,
      totalSuppliers,
      totalStock,
      activeAlerts,
      inboundToday,
      outboundToday,
    };
  }

  // Báo cáo nhập - xuất - tồn chi tiết theo thời gian
  async getInventoryMovementReport(
    startDate: Date,
    endDate: Date,
    warehouseId?: string,
  ) {
    const whereInbound: any = {
      transactionDate: Between(startDate, endDate),
    };
    const whereOutbound: any = {
      transactionDate: Between(startDate, endDate),
    };

    if (warehouseId) {
      whereInbound.warehouseId = warehouseId;
      whereOutbound.warehouseId = warehouseId;
    }

    // Lấy giao dịch nhập
    const inboundTransactions = await this.inboundRepository.find({
      where: whereInbound,
      relations: ['items', 'items.product', 'warehouse'],
      order: { transactionDate: 'ASC' },
    });

    // Lấy giao dịch xuất
    const outboundTransactions = await this.outboundRepository.find({
      where: whereOutbound,
      relations: ['items', 'items.product', 'warehouse'],
      order: { transactionDate: 'ASC' },
    });

    // Lấy tồn kho hiện tại
    const stockWhere: any = {};
    if (warehouseId) {
      stockWhere.warehouseId = warehouseId;
    }
    const currentStock = await this.stockRepository.find({
      where: stockWhere,
      relations: ['product', 'warehouse'],
    });

    // Tính tổng nhập, xuất theo sản phẩm
    const productSummary = new Map();

    inboundTransactions.forEach((trans) => {
      trans.items?.forEach((item) => {
        const key = item.productId;
        if (!productSummary.has(key)) {
          productSummary.set(key, {
            product: item.product,
            totalInbound: 0,
            totalOutbound: 0,
            inboundValue: 0,
            outboundValue: 0,
          });
        }
        const summary = productSummary.get(key);
        summary.totalInbound += item.quantity;
        summary.inboundValue += item.totalPrice;
      });
    });

    outboundTransactions.forEach((trans) => {
      trans.items?.forEach((item) => {
        const key = item.productId;
        if (!productSummary.has(key)) {
          productSummary.set(key, {
            product: item.product,
            totalInbound: 0,
            totalOutbound: 0,
            inboundValue: 0,
            outboundValue: 0,
          });
        }
        const summary = productSummary.get(key);
        summary.totalOutbound += item.quantity;
        summary.outboundValue += item.totalPrice;
      });
    });

    // Thêm tồn kho hiện tại
    currentStock.forEach((stock) => {
      if (productSummary.has(stock.productId)) {
        productSummary.get(stock.productId).currentStock = stock.quantity;
      }
    });

    return {
      period: { startDate, endDate },
      summary: {
        totalInboundTransactions: inboundTransactions.length,
        totalOutboundTransactions: outboundTransactions.length,
        totalInboundValue: inboundTransactions.reduce(
          (sum, t) => sum + t.totalAmount,
          0,
        ),
        totalOutboundValue: outboundTransactions.reduce(
          (sum, t) => sum + t.totalAmount,
          0,
        ),
      },
      productDetails: Array.from(productSummary.values()),
      inboundTransactions,
      outboundTransactions,
    };
  }

  // Báo cáo tồn kho theo kho và nhóm hàng
  async getDetailedStockReport(warehouseId?: string, category?: string) {
    const queryBuilder = this.stockRepository
      .createQueryBuilder('stock')
      .leftJoinAndSelect('stock.product', 'product')
      .leftJoinAndSelect('stock.warehouse', 'warehouse');

    if (warehouseId) {
      queryBuilder.andWhere('stock.warehouseId = :warehouseId', {
        warehouseId,
      });
    }

    if (category) {
      queryBuilder.andWhere('product.category = :category', { category });
    }

    const stocks = await queryBuilder.getMany();

    // Nhóm theo kho
    const byWarehouse = new Map();
    stocks.forEach((stock) => {
      const key = stock.warehouseId;
      if (!byWarehouse.has(key)) {
        byWarehouse.set(key, {
          warehouse: stock.warehouse,
          totalProducts: 0,
          totalQuantity: 0,
          totalValue: 0,
          items: [],
        });
      }
      const warehouseData = byWarehouse.get(key);
      warehouseData.totalProducts++;
      warehouseData.totalQuantity += stock.quantity;
      warehouseData.totalValue += stock.quantity * (stock.product?.price || 0);
      warehouseData.items.push({
        product: stock.product,
        quantity: stock.quantity,
        minThreshold: stock.minThreshold,
        maxThreshold: stock.maxThreshold,
        value: stock.quantity * (stock.product?.price || 0),
      });
    });

    // Nhóm theo danh mục
    const byCategory = new Map();
    stocks.forEach((stock) => {
      const key = stock.product?.category || 'Chưa phân loại';
      if (!byCategory.has(key)) {
        byCategory.set(key, {
          category: key,
          totalProducts: 0,
          totalQuantity: 0,
          totalValue: 0,
        });
      }
      const categoryData = byCategory.get(key);
      categoryData.totalProducts++;
      categoryData.totalQuantity += stock.quantity;
      categoryData.totalValue += stock.quantity * (stock.product?.price || 0);
    });

    return {
      byWarehouse: Array.from(byWarehouse.values()),
      byCategory: Array.from(byCategory.values()),
      totalProducts: stocks.length,
      totalQuantity: stocks.reduce((sum, s) => sum + s.quantity, 0),
      totalValue: stocks.reduce(
        (sum, s) => sum + s.quantity * (s.product?.price || 0),
        0,
      ),
    };
  }

  // Phân tích xu hướng tồn kho
  async getStockTrendAnalysis(months: number = 6) {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    // Lấy dữ liệu nhập xuất theo tháng
    const inboundData = await this.inboundRepository
      .createQueryBuilder('inbound')
      .select("DATE_TRUNC('month', inbound.transactionDate)", 'month')
      .addSelect('SUM(inbound.totalAmount)', 'totalAmount')
      .addSelect('COUNT(*)', 'count')
      .where('inbound.transactionDate >= :startDate', { startDate })
      .andWhere('inbound.transactionDate <= :endDate', { endDate })
      .groupBy("DATE_TRUNC('month', inbound.transactionDate)")
      .orderBy('month', 'ASC')
      .getRawMany();

    const outboundData = await this.outboundRepository
      .createQueryBuilder('outbound')
      .select("DATE_TRUNC('month', outbound.transactionDate)", 'month')
      .addSelect('SUM(outbound.totalAmount)', 'totalAmount')
      .addSelect('COUNT(*)', 'count')
      .where('outbound.transactionDate >= :startDate', { startDate })
      .andWhere('outbound.transactionDate <= :endDate', { endDate })
      .groupBy("DATE_TRUNC('month', outbound.transactionDate)")
      .orderBy('month', 'ASC')
      .getRawMany();

    // Tính xu hướng
    const trends: Array<{
      month: string;
      inboundAmount: number;
      outboundAmount: number;
      inboundCount: number;
      outboundCount: number;
      netChange: number;
    }> = [];
    for (let i = 0; i < months; i++) {
      const date = new Date();
      date.setMonth(date.getMonth() - (months - i - 1));
      const monthKey = date.toISOString().substring(0, 7);

      const inbound = inboundData.find((d) =>
        d.month?.toString().startsWith(monthKey),
      );
      const outbound = outboundData.find((d) =>
        d.month?.toString().startsWith(monthKey),
      );

      trends.push({
        month: monthKey,
        inboundAmount: parseFloat(inbound?.totalAmount || 0),
        outboundAmount: parseFloat(outbound?.totalAmount || 0),
        inboundCount: parseInt(inbound?.count || 0),
        outboundCount: parseInt(outbound?.count || 0),
        netChange:
          parseFloat(inbound?.totalAmount || 0) -
          parseFloat(outbound?.totalAmount || 0),
      });
    }

    // Tính tỷ lệ luân chuyển trung bình
    const avgOutbound =
      trends.reduce((sum, t) => sum + t.outboundAmount, 0) / trends.length;
    const currentStock = await this.stockRepository.find();
    const totalStockValue = currentStock.reduce(
      (sum, s) => sum + s.quantity * (s.product?.price || 0),
      0,
    );
    const turnoverRate =
      totalStockValue > 0 ? avgOutbound / totalStockValue : 0;

    // Đề xuất kế hoạch nhập hàng
    const recommendations: string[] = [];
    if (turnoverRate < 0.2) {
      recommendations.push(
        'Tỷ lệ luân chuyển thấp. Xem xét giảm lượng hàng tồn kho.',
      );
    } else if (turnoverRate > 0.8) {
      recommendations.push(
        'Tỷ lệ luân chuyển cao. Nên tăng lượng nhập hàng để tránh thiếu hàng.',
      );
    }

    // Kiểm tra xu hướng tăng/giảm
    const recentTrend = trends.slice(-3);
    const isIncreasing = recentTrend.every(
      (t, i) =>
        i === 0 || t.outboundAmount >= recentTrend[i - 1].outboundAmount,
    );
    if (isIncreasing) {
      recommendations.push(
        'Nhu cầu xuất hàng đang tăng. Cần chuẩn bị tăng nhập hàng trong kỳ tới.',
      );
    }

    return {
      period: { startDate, endDate, months },
      trends,
      analysis: {
        avgInbound:
          trends.reduce((sum, t) => sum + t.inboundAmount, 0) / trends.length,
        avgOutbound,
        totalStockValue,
        turnoverRate: turnoverRate.toFixed(2),
      },
      recommendations,
    };
  }

  // Thống kê hàng bán chạy với thời gian
  async getFastMovingProductsDetailed(
    limit: number = 10,
    startDate?: Date,
    endDate?: Date,
  ) {
    const queryBuilder = this.outboundItemRepository
      .createQueryBuilder('item')
      .leftJoinAndSelect('item.product', 'product')
      .leftJoinAndSelect('item.outbound', 'outbound')
      .select('item.productId', 'productId')
      .addSelect('product.name', 'productName')
      .addSelect('product.sku', 'productSku')
      .addSelect('product.category', 'productCategory')
      .addSelect('SUM(item.quantity)', 'totalQuantity')
      .addSelect('SUM(item.totalPrice)', 'totalRevenue')
      .addSelect('COUNT(DISTINCT outbound.id)', 'transactionCount')
      .groupBy('item.productId')
      .addGroupBy('product.name')
      .addGroupBy('product.sku')
      .addGroupBy('product.category')
      .orderBy('totalQuantity', 'DESC')
      .limit(limit);

    if (startDate && endDate) {
      queryBuilder
        .andWhere('outbound.transactionDate >= :startDate', { startDate })
        .andWhere('outbound.transactionDate <= :endDate', { endDate });
    }

    const results = await queryBuilder.getRawMany();

    return results.map((r) => ({
      product: {
        id: r.productId,
        name: r.productName,
        sku: r.productSku,
        category: r.productCategory,
      },
      totalQuantity: parseInt(r.totalQuantity),
      totalRevenue: parseFloat(r.totalRevenue),
      transactionCount: parseInt(r.transactionCount),
      avgQuantityPerTransaction:
        parseInt(r.totalQuantity) / parseInt(r.transactionCount),
    }));
  }

  // Thống kê hàng chậm luân chuyển
  async getSlowMovingProductsDetailed(
    limit: number = 10,
    daysThreshold: number = 90,
  ) {
    const thresholdDate = new Date();
    thresholdDate.setDate(thresholdDate.getDate() - daysThreshold);

    // Lấy sản phẩm có tồn kho nhưng ít xuất
    const products = await this.productRepository.find({
      relations: ['stocks', 'outboundItems', 'outboundItems.outbound'],
    });

    const slowMoving = products
      .map((product) => {
        const totalStock =
          product.stocks?.reduce((sum, s) => sum + s.quantity, 0) || 0;

        // Lọc outbound trong khoảng thời gian
        const recentOutbound = product.outboundItems?.filter(
          (item) =>
            item.outbound &&
            new Date(item.outbound.transactionDate) >= thresholdDate,
        );

        const totalSold =
          recentOutbound?.reduce((sum, item) => sum + item.quantity, 0) || 0;

        const daysSinceLastSale = product.outboundItems?.length
          ? Math.floor(
              (Date.now() -
                new Date(
                  Math.max(
                    ...product.outboundItems.map((i) =>
                      new Date(i.outbound?.transactionDate || 0).getTime(),
                    ),
                  ),
                ).getTime()) /
                (1000 * 60 * 60 * 24),
            )
          : 999;

        return {
          product: {
            id: product.id,
            name: product.name,
            sku: product.sku,
            category: product.category,
            brand: product.brand,
          },
          totalStock,
          totalSold,
          turnoverRate: totalStock > 0 ? totalSold / totalStock : 0,
          daysSinceLastSale,
          stockValue: totalStock * product.price,
        };
      })
      .filter((p) => p.totalStock > 0)
      .sort((a, b) => a.turnoverRate - b.turnoverRate)
      .slice(0, limit);

    return slowMoving;
  }
}
