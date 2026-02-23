import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  matches,
} from 'class-validator';

export class UpdatePasswordDto {
  @ApiProperty({
    description: 'USER OLD PASSWORD',
    example: 'XXXXXXXXXXXXX',
    required: true,
  })
  @IsNotEmpty({ message: 'Password must not be empty' })
  @IsString()
  oldPassword: string;
  @ApiProperty({
    description: 'USER NEW PASSWORD',
    example: 'XXXXXXXXXXXXXX',
    required: true,
    minLength: 8,
  })
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
    {
      message:
        'Password must contain atleast 1 uppercase letter,1 lowercase letter, 1 number , and one special character',
    },
  )
  @IsNotEmpty({ message: 'Password must not be empty' })
  @IsString()
  newPassword: string;
  @ApiProperty({
    description: 'Confirm Password',
    example: 'XXXXXXXXXXXXXX',
    required: true,
    minLength: 8,
  })
  @IsNotEmpty({ message: 'Password must not be empty' })
  @IsString()
  confirmPassword: string;
}
