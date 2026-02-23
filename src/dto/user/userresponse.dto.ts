import { ApiProperty, ApiResponse } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class UserResponseDto {
  @ApiProperty({
    description: 'USER ID',
    example: '12321321-232-21321321-dasd-13-21-3dsa',
  })
  id: string;
  @ApiProperty({
    description: 'USER EMAIL Address',
    example: 'user@emailadress.com',
  })
  email: string;
  @ApiProperty({ description: 'USER FIRST NAME', example: 'John' })
  firstName: string | null;
  @ApiProperty({ description: 'USER LAST NAME', example: 'Doe' })
  lastName: string | null;
  @ApiProperty({ description: 'USER ROLE', enum: Role })
  role: Role;
  @ApiProperty({
    description: 'Creation Date',
    example: '2026-02-17T11:10:22.000Z',
  })
  createdAt: Date;
  @ApiProperty({
    description: 'Updated Date',
    example: '2026-02-17T11:10:22.000Z',
  })
  updatedAt: Date;
}
