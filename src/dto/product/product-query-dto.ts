import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class QueryProductDto {
  @ApiPropertyOptional({
    description: 'filter by active Status',
    example: true,
  })
  @Transform(({ value }) => {
    return value === 'true' ? true : value === 'false' ? false : undefined;
  })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'filter by search',
    example: 'Electronics',
  })
  @IsString()
  @IsOptional()
  search?: string;
  @ApiPropertyOptional({
    description: 'filter by search',
    example: 'Electronics',
  })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiProperty({
    description: 'Products page',
    example: 1,
    required: false,
    default: 1,
    minimum: 1,
  })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  @Min(1)
  page: number = 1;

  @ApiProperty({
    description: 'Products limit',
    example: 10,
    required: false,
    default: 10,
    minimum: 1,
  })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  @Min(1)
  limit: 10;
}
