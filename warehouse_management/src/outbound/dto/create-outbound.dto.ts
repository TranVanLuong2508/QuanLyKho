import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';
import { DestinationType } from '../outbound-transaction.entity';

export class OutboundItemDto {
  @IsUUID()
  @IsNotEmpty()
  productId: string;

  @IsNumber()
  @Min(1)
  quantity: number;

  @IsNumber()
  @Min(0)
  unitPrice: number;
}

export class CreateOutboundDto {
  @IsUUID()
  @IsNotEmpty()
  warehouseId: string;

  @IsEnum(DestinationType)
  @IsNotEmpty()
  destinationType: DestinationType;

  @IsString()
  @IsOptional()
  destinationId?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OutboundItemDto)
  items: OutboundItemDto[];

  @IsString()
  @IsOptional()
  notes?: string;
}
