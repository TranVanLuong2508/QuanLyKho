import { IsOptional, IsUUID, IsEnum, IsDateString } from 'class-validator';
import { DestinationType } from '../outbound-transaction.entity';

export class FilterOutboundDto {
  @IsOptional()
  @IsUUID()
  warehouseId?: string;

  @IsOptional()
  @IsEnum(DestinationType)
  destinationType?: DestinationType;

  @IsOptional()
  @IsUUID()
  productId?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsUUID()
  createdById?: string;
}
