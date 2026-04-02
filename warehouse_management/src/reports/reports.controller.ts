import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/user.entity';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('inbound-outbound')
  @Roles(UserRole.WAREHOUSE_MANAGER, UserRole.BUSINESS_MANAGER)
  getInboundOutboundReport(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    return this.reportsService.getInboundOutboundReport(start, end);
  }

  @Get('stock-by-warehouse')
  @Roles(UserRole.WAREHOUSE_MANAGER, UserRole.BUSINESS_MANAGER)
  getStockByWarehouse() {
    return this.reportsService.getStockByWarehouse();
  }

  @Get('stock-by-category')
  @Roles(UserRole.WAREHOUSE_MANAGER, UserRole.BUSINESS_MANAGER)
  getStockByCategory() {
    return this.reportsService.getStockByCategory();
  }

  @Get('fast-moving-products')
  @Roles(UserRole.WAREHOUSE_MANAGER, UserRole.BUSINESS_MANAGER)
  getFastMovingProducts(@Query('limit') limit?: string) {
    const numLimit = limit ? parseInt(limit, 10) : 10;
    return this.reportsService.getFastMovingProducts(numLimit);
  }

  @Get('slow-moving-products')
  @Roles(UserRole.WAREHOUSE_MANAGER, UserRole.BUSINESS_MANAGER)
  getSlowMovingProducts(@Query('limit') limit?: string) {
    const numLimit = limit ? parseInt(limit, 10) : 10;
    return this.reportsService.getSlowMovingProducts(numLimit);
  }

  @Get('dashboard')
  getDashboardStats() {
    return this.reportsService.getDashboardStats();
  }

  @Get('inventory-movement')
  @Roles(UserRole.WAREHOUSE_MANAGER, UserRole.BUSINESS_MANAGER)
  getInventoryMovementReport(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('warehouseId') warehouseId?: string,
  ) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    return this.reportsService.getInventoryMovementReport(
      start,
      end,
      warehouseId,
    );
  }

  @Get('detailed-stock')
  @Roles(UserRole.WAREHOUSE_MANAGER, UserRole.BUSINESS_MANAGER)
  getDetailedStockReport(
    @Query('warehouseId') warehouseId?: string,
    @Query('category') category?: string,
  ) {
    return this.reportsService.getDetailedStockReport(warehouseId, category);
  }

  @Get('stock-trend')
  @Roles(UserRole.WAREHOUSE_MANAGER, UserRole.BUSINESS_MANAGER)
  getStockTrendAnalysis(@Query('months') months?: string) {
    const numMonths = months ? parseInt(months, 10) : 6;
    return this.reportsService.getStockTrendAnalysis(numMonths);
  }

  @Get('fast-moving-detailed')
  @Roles(UserRole.WAREHOUSE_MANAGER, UserRole.BUSINESS_MANAGER)
  getFastMovingProductsDetailed(
    @Query('limit') limit?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const numLimit = limit ? parseInt(limit, 10) : 10;
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    return this.reportsService.getFastMovingProductsDetailed(
      numLimit,
      start,
      end,
    );
  }

  @Get('slow-moving-detailed')
  @Roles(UserRole.WAREHOUSE_MANAGER, UserRole.BUSINESS_MANAGER)
  getSlowMovingProductsDetailed(
    @Query('limit') limit?: string,
    @Query('daysThreshold') daysThreshold?: string,
  ) {
    const numLimit = limit ? parseInt(limit, 10) : 10;
    const days = daysThreshold ? parseInt(daysThreshold, 10) : 90;
    return this.reportsService.getSlowMovingProductsDetailed(numLimit, days);
  }
}
