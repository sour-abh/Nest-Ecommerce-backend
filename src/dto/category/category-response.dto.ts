import { ApiOperation, ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CategoryResponseDto {
  @ApiProperty({
    description: 'category id',
    example: '12321321-232-21321321-dasd-13-21-3dsa',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({
    description: 'category name',
    example: 'Electronics',
    maxLength: 100,
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({
    description: 'category description',
    example: 'Electronics',
    maxLength: 250,
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  description?: string | null;

  @ApiProperty({
    description: 'Category slug',
    example: '/electronics',
    maxLength: 100,
    required: true,
  })
  @IsString()
  @MaxLength(100)
  slug: string;

  @ApiProperty({
    description: 'Category image',
    example: 'https://example.com/image.jpg',
    required: false,
    maxLength: 255,
  })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  imageUrl?: string | null;

  @ApiProperty({
    description: 'Category active State',
    example: true,
    required: false,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive: boolean;
  @ApiProperty({
    description: 'Category creation date',
    example: '2026-02-17T11:10:22.000Z',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  createdAt: Date;
  @ApiProperty({
    description: 'Category updated date',
    example: '2026-02-17T11:10:22.000Z',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  updatedAt: Date;

  @ApiProperty({
    description: 'Category product count',
    example: 10,
    required: true,
  })
  @IsNumber()
  @IsNotEmpty()
  productCount: number;
}
