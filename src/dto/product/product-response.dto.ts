import { ApiProperty } from '@nestjs/swagger';
import { Decimal } from '@prisma/client/runtime/client';

export class ProductResponseDto {
  @ApiProperty({
    description: 'Product id',
    example: '1',
    required: true,
  })
  id: string;
  @ApiProperty({
    description: 'Product name',
    example: 'Product 1',
  })
  name: string;
  @ApiProperty({
    description: 'Product description',
    example: 'Product 1 description',
    nullable: true,
  })
  description: string | null;
  @ApiProperty({
    description: 'Product price',
    example: 100,
  })
  price: number;

  @ApiProperty({
    description: 'Product stock',
    example: 10,
  })
  stock: number;

  @ApiProperty({ description: 'product category id', example: '1' })
  categoryId: string;

  @ApiProperty({
    description: 'Product images',
    example: ['image1.jpg', 'image2.jpg'],
    nullable: true,
  })
  imageUrl: string[] | null;
  @ApiProperty({
    description: 'Product sizes',
    example: ['S', 'M', 'L'],
    nullable: true,
  })
  sizes: string[] | null;

  @ApiProperty({
    description: 'Comparison price',
    example: 120,
    nullable: true,
  })
  comparePrice: number | null;

  @ApiProperty({
    description: 'Is product featured',
    example: false,
  })
  isFeatured: boolean;

  @ApiProperty({
    description: 'Product rating',
    example: 4.5,
  })
  rating: number;

  @ApiProperty({
    description: 'Product reviews',
    example: 'Good product',
    nullable: true,
  })
  reviews: string | null;

  @ApiProperty({ description: 'Product active status' })
  isActive: boolean;

  @ApiProperty({
    description: 'Product sku',
    example: 'wh-100',
  })
  sku: string;

  @ApiProperty({
    description: 'product created at',
    example: '2022-01-01T00:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'product updated at',
    example: '2022-01-01T00:00:00.000Z',
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'product category',
    example: 'category 1',
  })
  category: string;
}
