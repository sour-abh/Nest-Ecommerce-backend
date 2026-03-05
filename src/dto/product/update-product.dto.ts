import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class UpdateProductDto {
  @ApiProperty({
    description: 'Product name',
    example: 'Product 1',
    maxLength: 200,
    required: false,
  })
  @MaxLength(200)
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({
    description: 'Product description',
    example: 'Product 1 description',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Product price',
    example: 100,
    required: false,
    minimum: 0,
  })
  @Min(0)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Type(() => Number)
  @IsOptional()
  price?: number;

  @ApiProperty({
    description: 'Product stock',
    example: 10,
    required: false,
    minimum: 0,
  })
  @Min(0)
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  stock?: number;

  @ApiProperty({
    description: 'Product images',
    example: ['image1.jpg', 'image2.jpg'],
    required: false,
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  imageUrl?: string[];

  @ApiProperty({
    description: 'Product sizes',
    example: ['S', 'M', 'L'],
    required: false,
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  sizes?: string[];

  @ApiProperty({
    description: 'Product category id',
    example: 'electronics',
    required: false,
  })
  @IsString()
  @IsOptional()
  categoryId?: string;

  @ApiProperty({
    description: 'Product active status',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  isActive?: boolean;

  @ApiProperty({
    description: 'Product sku',
    example: 'WH-100',
    maxLength: 50,
    required: false,
  })
  @MaxLength(50)
  @IsString()
  @IsOptional()
  sku?: string;

  @ApiProperty({
    description: 'Comparison price (e.g., original price before discount)',
    example: 120,
    required: false,
    minimum: 0,
  })
  @Min(0)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsOptional()
  @Type(() => Number)
  comparePrice?: number;

  @ApiProperty({
    description: 'Is the product featured?',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  isFeatured?: boolean;

  @ApiProperty({
    description: 'Product Rating',
    example: 4.5,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  rating?: number;

  @ApiProperty({
    description: 'product reviews',
    example: 'very useful product',
    required: false,
  })
  @IsString()
  @IsOptional()
  reviews?: string;
}
