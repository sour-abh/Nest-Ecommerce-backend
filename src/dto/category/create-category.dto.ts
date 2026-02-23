import { ApiOperation, ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateCategoryDto {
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
  @MaxLength(250)
  description?: string;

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
  imageUrl?: string;

  @ApiProperty({
    description: 'Category active State',
    example: true,
    required: false,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive: boolean;
}
