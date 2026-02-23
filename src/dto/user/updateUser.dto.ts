import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { IsEmail, IsOptional, IsString } from 'class-validator';

export class UpdateUserDto {
  @ApiProperty({
    description: 'USER EMAIL Address',
    example: 'user@emailadress.com',
    required: false,
  })
  @IsOptional()
  @IsEmail()
  email?: string;
  @ApiProperty({
    description: 'USER FIRST NAME',
    example: 'John',
    required: false,
  })
  @IsOptional()
  @IsString()
  firstName?: string | null;
  @ApiProperty({
    description: 'USER LAST NAME',
    example: 'Doe',
    required: false,
  })
  @IsOptional()
  @IsString()
  lastName?: string | null;
}
