import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateProductDto {
  @ApiProperty({
    description: 'Product name',
    example: 'Product 1',
    maxLength: 200,
    required: true,
  })
  @MaxLength(200)
  @IsString()
  @IsNotEmpty()
  name: string;
  @ApiProperty({
    description: 'Product description',
    example: 'Product 1 description',
  })
  @IsString()
  @IsOptional()
  description?: string;
  @ApiProperty({
    description: 'Product price',
    example: 100,
    required: true,
    minimum: 0,
  })
  @Min(0)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Type(() => Number)
  @IsNotEmpty()
  price: number;

  @ApiProperty({
    description: 'Product stock',
    example: 10,
    required: true,
    minimum: 0,
  })
  @Min(0)
  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  stock: number;

  @ApiProperty({
    description: 'Product image',
    example: 'image.jpg',
    required: false,
  })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiProperty({
    description: 'Product category id',
    example: 'electronics',
    required: true,
  })
  @IsString()
  categoryId: string;

  @ApiProperty({
    description: 'Product active status',
    example: true,
    default: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  isActive?: boolean;

  @ApiProperty({
    description: 'Product stock keeping unit unique identifier',
    example: 'WH-100',
    maxLength: 50,
    required: true,
  })
  @MaxLength(50)
  @IsString()
  @IsNotEmpty()
  sku: string;

  //   @ApiProperty({
  //     description: 'product category',
  //     example: 'category 1',
  //     required: true,
  //   })
  //   @IsString()
  //   @IsNotEmpty()
  //   category: string;
}
