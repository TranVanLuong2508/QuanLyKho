import { IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class UpdateStockThresholdDto {
    @IsUUID()
    stockId: string;

    @IsNumber()
    @Min(0)
    @IsOptional()
    minThreshold?: number;

    @IsNumber()
    @Min(0)
    @IsOptional()
    maxThreshold?: number;
}
