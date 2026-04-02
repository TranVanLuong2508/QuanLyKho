import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { WarehouseStatus } from '../warehouse.entity';

export class CreateWarehouseDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsEnum(WarehouseStatus)
  status: WarehouseStatus = WarehouseStatus.ACTIVE;
}
