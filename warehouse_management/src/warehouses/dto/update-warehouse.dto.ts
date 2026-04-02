import { IsEnum, IsOptional, IsString } from 'class-validator';
import { WarehouseStatus } from '../warehouse.entity';

export class UpdateWarehouseDto {
  @IsString()
  @IsOptional()
  code?: string;

  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsEnum(WarehouseStatus)
  @IsOptional()
  status?: WarehouseStatus;
}
