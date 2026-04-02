import {
    Controller,
    Get,
    Patch,
    Body,
    Param,
    Query,
    UseGuards
} from '@nestjs/common';
import { StockService } from './stock.service';
import { UpdateStockThresholdDto } from './dto/update-stock-threshold.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('stock')
@UseGuards(JwtAuthGuard)
export class StockController {
    constructor(private readonly stockService: StockService) { }

    @Get()
    findAll(
        @Query('warehouseId') warehouseId?: string,
        @Query('productId') productId?: string,
    ) {
        return this.stockService.findAll(warehouseId, productId);
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.stockService.findOne(id);
    }

    @Patch('threshold')
    updateThreshold(@Body() updateDto: UpdateStockThresholdDto) {
        return this.stockService.updateThreshold(updateDto);
    }

    @Get('warehouse/:warehouseId')
    getStockByWarehouse(@Param('warehouseId') warehouseId: string) {
        return this.stockService.getStockByWarehouse(warehouseId);
    }

    @Get('product/:productId')
    getStockByProduct(@Param('productId') productId: string) {
        return this.stockService.getStockByProduct(productId);
    }
}
