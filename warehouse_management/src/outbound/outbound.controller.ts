import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { OutboundService } from './outbound.service';
import { CreateOutboundDto } from './dto/create-outbound.dto';
import { FilterOutboundDto } from './dto/filter-outbound.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('outbound')
@UseGuards(JwtAuthGuard)
export class OutboundController {
  constructor(private readonly outboundService: OutboundService) {}

  @Post()
  create(
    @Body() createOutboundDto: CreateOutboundDto,
    @CurrentUser() user: any,
  ) {
    return this.outboundService.create(createOutboundDto, user.id);
  }

  @Get()
  findAll(@Query() filters: FilterOutboundDto) {
    return this.outboundService.findAll(filters);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.outboundService.findOne(id);
  }
}
