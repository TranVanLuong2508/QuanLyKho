import {
    Controller,
    Get,
    Param,
    Query,
    UseGuards
} from '@nestjs/common';
import { SupplyChainService } from './supply-chain.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('supply-chain')
@UseGuards(JwtAuthGuard)
export class SupplyChainController {
    constructor(private readonly supplyChainService: SupplyChainService) { }

    @Get()
    findAll(@Query('productId') productId?: string) {
        return this.supplyChainService.findAll(productId);
    }

    @Get('product/:productId/timeline')
    getProductTimeline(@Param('productId') productId: string) {
        return this.supplyChainService.getProductTimeline(productId);
    }

    @Get('statistics')
    getStatistics() {
        return this.supplyChainService.getStatistics();
    }
}
