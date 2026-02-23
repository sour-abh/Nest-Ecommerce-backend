import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MIN,
} from 'class-validator';

export class QueryCategoryDto {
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
    description: 'filter by category name',
    example: 'Electronics',
  })
  @IsString()
  @IsOptional()
  search?: string;
  @ApiProperty({
    description: 'Category page',
    example: 1,
    required: false,
    default: 1,
    minimum: 1,
  })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  @Min(1)
  page: 1;

  @ApiProperty({
    description: 'Category limit',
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
