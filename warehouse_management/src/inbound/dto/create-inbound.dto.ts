import { Type } from 'class-transformer';
import {
    IsArray,
    IsIn,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
    IsUUID,
    Min,
    ValidateNested
} from 'class-validator';

export class InboundItemDto {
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

export class CreateInboundDto {
    @IsUUID()
    @IsNotEmpty()
    warehouseId: string;

    @IsString()
    @IsIn(['SUPPLIER', 'TRANSFER'])
    sourceType: 'SUPPLIER' | 'TRANSFER';

    @IsUUID()
    @IsOptional()
    supplierId?: string;

    @IsUUID()
    @IsOptional()
    sourceWarehouseId?: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => InboundItemDto)
    items: InboundItemDto[];

    @IsString()
    @IsOptional()
    notes?: string;
}
