import { Type } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

export enum OrderStatus {
  PENDING = 'PENDING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  PROCESSING = 'PROCESSING',
}

export class QueryOrderDto {
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  page?: number = 1;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  limit?: number = 10;
  @IsNumber()
  @IsString()
  @IsOptional()
  status?: OrderStatus = OrderStatus.PENDING;

  @IsString()
  @IsOptional()
  search?: string;
}
