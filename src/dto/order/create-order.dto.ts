import { ApiOperation, ApiProperty } from '@nestjs/swagger';
import { OrderStatus } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

class OrderItemDto {
  @ApiProperty({
    description: 'Product Id placed by the user',
    type: String,
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  productId: string;

  @ApiProperty({
    description: 'Quantity placed by the user',
    type: Number,
    required: true,
  })
  @IsNotEmpty()
  @IsNumber()
  quantity: number;

  @ApiProperty({
    description: 'Order id ',
    type: String,
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  orderId: string;

  @ApiProperty({
    description: 'Product price',
    example: 100,
    required: true,
    minimum: 0,
  })
  @Min(0)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'price must be a number ex 49.99' },
  )
  @Type(() => Number)
  @IsNotEmpty()
  price: number;

  @ApiProperty({
    description: 'Product size',
    example: 'M',
    required: false,
  })
  @IsOptional()
  @IsString()
  size?: string;
}

export class CreateOrderDto {
  //   @ApiProperty({
  //     description: 'User Id placed by the user',
  //     type: String,
  //     required: true,
  //   })
  //   @IsNotEmpty()
  //   @IsString()
  //   userId: string;

  //   @ApiProperty({
  //     description: 'Order Number',
  //     type: String,
  //     required: true,
  //   })
  //   @IsNotEmpty()
  //   @IsString()
  //   orderNumber: string;

  //   @ApiProperty({
  //     description: 'OrderStatus',
  //     type: String,
  //     required: true,
  //   })
  //   @IsNotEmpty()
  //   @IsString()
  //   orderStatus: OrderStatus;

  //   @ApiProperty({
  //     description: 'Total Amount',
  //     type: Number,
  //     required: true,
  //     minimum: 0,
  //   })
  //   @IsNumber({ maxDecimalPlaces: 2 })
  //   @IsNotEmpty()
  //   @Type(() => Number)
  //   totalAmount: number;

  //   @ApiProperty({
  //     description: 'Cart Id',
  //     type: String,
  //     required: true,
  //   })
  //   @IsNotEmpty()
  //   @IsString()
  //   cartId: string;

  @ApiProperty({
    description: 'Shipping Address',
    type: String,
  })
  @IsOptional()
  @IsString()
  shippingAddress?: string | null;

  @ApiProperty({
    description: 'billingAddress',
    type: String,
  })
  @IsOptional()
  @IsString()
  billingAddress?: string | null;

  @ApiProperty({
    description: 'Order Items',
    type: OrderItemDto,
    required: true,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @IsNotEmpty()
  @Type(() => OrderItemDto)
  orderItems: OrderItemDto[];
}
