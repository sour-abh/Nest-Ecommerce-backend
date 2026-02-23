import { ApiProperty } from '@nestjs/swagger';
import { PaymentStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreatePaymentDto {
  //   @ApiProperty({
  //     description: 'userID',
  //   })
  //   @IsNotEmpty()
  //   @IsString()
  //   userId: string;

  @ApiProperty({ description: 'amount to be paid' })
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'amount must be a number example 100.00' },
  )
  @IsNotEmpty()
  @Min(0, { message: 'amount must be greater than 0' })
  @Type(() => Number)
  amount: number;

  @ApiProperty({
    description: 'Client Secret Key',
    example: 'sk_test_51Q...',
  })
  @IsNotEmpty()
  @IsString()
  clientSecret: string;

  @ApiProperty({
    description: 'Payment status',
  })
  @IsNotEmpty()
  @IsEnum(PaymentStatus)
  paymentStatus: PaymentStatus = PaymentStatus.PENDING;

  @ApiProperty({ description: 'currency' })
  @IsNotEmpty()
  @IsString()
  currency: string;

  @ApiProperty({
    description: 'Payment method',
  })
  @IsOptional()
  @IsString()
  paymentMethod?: string | null;

  @ApiProperty({
    description: 'Transaction ID',
  })
  @IsNotEmpty()
  @IsString()
  transactionId: string;

  @ApiProperty({
    description: 'Order ID',
  })
  @IsNotEmpty()
  @IsString()
  orderId: string;
}
