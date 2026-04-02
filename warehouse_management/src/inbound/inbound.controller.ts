import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    Query,
    UseGuards
} from '@nestjs/common';
import { InboundService } from './inbound.service';
import { CreateInboundDto } from './dto/create-inbound.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('inbound')
@UseGuards(JwtAuthGuard)
export class InboundController {
    constructor(private readonly inboundService: InboundService) { }

    @Post()
    create(
        @Body() createInboundDto: CreateInboundDto,
        @CurrentUser() user: any,
    ) {
        return this.inboundService.create(createInboundDto, user.id);
    }

    @Get()
    findAll(
        @Query('warehouseId') warehouseId?: string,
        @Query('supplierId') supplierId?: string,
    ) {
        return this.inboundService.findAll(warehouseId, supplierId);
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.inboundService.findOne(id);
    }
}
