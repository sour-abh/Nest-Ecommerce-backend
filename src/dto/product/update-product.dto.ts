import { ApiProperty } from '@nestjs/swagger';
import { Decimal } from '@prisma/client/runtime/client';

export class UpdateProductDto {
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
    description: 'Product image',
    example: 'image.jpg',
  })
  imageUrl: string | null;

  @ApiProperty({ description: 'Product active status' })
  isActive: boolean;

  @ApiProperty({
    description: 'Product sku',
    example: 'wh-100',
  })
  sku: string;

  //   @ApiProperty({ description: 'Product Rating', example: 4.5, required: true })
  //   @IsNumber()
  //   @IsNotEmpty()
  //   rating: number;

  //   @ApiProperty({
  //     description: 'product reveiws',
  //     example: ' very useful product',
  //   })

  //   reviews: string;

  //   @ApiProperty({
  //     description: 'product category',
  //     example: 'category 1',
  //   })
  //   category: string;
}
