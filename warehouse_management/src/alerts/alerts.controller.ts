import {
  Controller,
  Get,
  Patch,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AlertsService } from './alerts.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AlertType } from './stock-alert.entity';

@Controller('alerts')
@UseGuards(JwtAuthGuard)
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) {}

  @Get()
  findAll(
    @Query('isResolved') isResolved?: string,
    @Query('alertType') alertType?: AlertType,
  ) {
    const resolvedBool =
      isResolved === 'true' ? true : isResolved === 'false' ? false : undefined;
    return this.alertsService.findAll(resolvedBool, alertType);
  }

  @Patch(':id/resolve')
  resolve(@Param('id') id: string) {
    return this.alertsService.resolve(id);
  }

  @Get('count/active')
  getActiveAlertsCount() {
    return this.alertsService.getActiveAlertsCount();
  }
}
