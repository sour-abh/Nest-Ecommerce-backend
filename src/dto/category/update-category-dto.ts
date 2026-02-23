import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { CreateCategoryDto } from './create-category.dto';

export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {
  @ApiProperty({
    description: 'Category Name',
    example: 'Category Name',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  name: string;
  @ApiProperty({
    description: 'Category Description',
    example: 'Category Description',
    required: true,
  })
  description?: string;
  @ApiProperty({
    description: 'Category Image URL',
    example: 'Category Image URL',
    required: true,
  })
  imageUrl?: string;
  @ApiProperty({
    description: 'Category Is Active',
    example: 'Category Is Active',
    required: true,
  })
  isActive: boolean;
}
