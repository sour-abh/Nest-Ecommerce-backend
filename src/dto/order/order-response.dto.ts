import { ApiProperty } from '@nestjs/swagger';
import { OrderStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

class OrderItemResponseDto {
  @ApiProperty({ description: 'orderitem id', example: 'daslkjdlksalkjd' })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ description: 'OrderId', example: 'daslkjdlksalkjd' })
  @IsString()
  @IsNotEmpty()
  orderId: string;

  @ApiProperty({ description: 'ProductId', example: 'daslkjdlksalkjd' })
  @IsString()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({ description: 'ProductName', example: 'Product Name' })
  @IsString()
  @IsNotEmpty()
  productName: string;

  @ApiProperty({ description: 'Quantity', example: 1 })
  @IsNumber()
  @IsNotEmpty()
  quantity: number;

  @ApiProperty({ description: 'Price', example: 100, minimum: 0 })
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'price must be a number ex 49.99' },
  )
  @IsNotEmpty()
  @Min(0)
  @Type(() => Number)
  price: number;

  @ApiProperty({ description: 'Sub Total', example: 100, minimum: 0 })
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Sub Total must be a number ex 49.99' },
  )
  @IsNotEmpty()
  @Min(0)
  @Type(() => Number)
  subTotal: number;

  @ApiProperty({
    description: 'Product size',
    example: 'M',
    nullable: true,
  })
  @IsString()
  @IsOptional()
  size?: string;

  @ApiProperty({
    description: 'Created At',
    type: Date,
  })
  @IsDate()
  @IsNotEmpty()
  createdAt: Date;

  @ApiProperty({
    description: 'Updated At',
    type: Date,
  })
  @IsDate()
  @IsNotEmpty()
  updatedAt: Date;
}

export class OrderResponseDto {
  @ApiProperty({
    description: 'Order id',
    example: 'daslkjdlksalkjd',
  })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({
    description: 'User id',
    example: 'daslkjdlksalkjd',
  })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({
    description: 'Order Number',
    example: 'daslkjdlksalkjd',
  })
  @IsString()
  @IsNotEmpty()
  orderNumber: string;

  @ApiProperty({
    description: 'Order Status',
    example: 'Completed',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  orderStatus: OrderStatus;

  @IsString()
  @IsOptional()
  description?: string | null;
  @ApiProperty({
    description: 'Order Totla Amount',
    example: 100,
    required: true,
    minimum: 0,
  })
  @Min(0)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Type(() => Number)
  @IsNotEmpty()
  totalAmount: number;

  @ApiProperty({
    description: 'Shipping Address',
    example: '123 Main St, Anytown, USA',
  })
  @IsString()
  @IsOptional()
  shippingAddress?: string | null;

  @ApiProperty({
    description: 'Billing Address',
    example: '123 Main St, Anytown, USA',
  })
  @IsString()
  @IsOptional()
  billingAddress?: string | null;

  @ApiProperty({
    description: 'Tracking Number',
    example: 'TRK123456789',
  })
  @IsString()
  @IsOptional()
  trackingNumber?: string | null;

  @ApiProperty({
    description: 'Notes',
    example: 'Please leave at the door',
  })
  @IsString()
  @IsOptional()
  notes?: string | null;

  @ApiProperty({
    description: 'Created At',
    type: Date,
  })
  @IsDate()
  @IsNotEmpty()
  createdAt: Date;

  @ApiProperty({
    description: 'Updated At',
    type: Date,
  })
  @IsDate()
  @IsNotEmpty()
  updatedAt: Date;

  @ApiProperty({
    description: 'Cart id',
    example: 'daslkjdlksalkjd',
  })
  @IsString()
  @IsNotEmpty()
  cartId: string;

  @ApiProperty({
    description: 'Order Items',
    example: '[]',
    type: [OrderItemResponseDto],
  })
  @IsArray()
  @Type(() => OrderItemResponseDto)
  orderItems: OrderItemResponseDto[];

  //   @ApiProperty({
  //     description: 'Payments',
  //     example: '[]',
  //   })
  //   @IsArray()
  //   @Type(() => PaymentResponseDto)
  //   payments: PaymentResponseDto[];
}

export class OrderApiResponseDto<T> {
  @ApiProperty({
    description: 'Order placement status',
    example: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  success: true;

  @ApiProperty({
    description: 'Returned Data',
    example: 'data:{}',
    type: Object,
  })
  data: T;

  @ApiProperty({
    description: 'Optional Message',
    example: 'Order placement was successfull',
    nullable: true,
    required: false,
  })
  message: String;
}

export class PaginatedOrderResponseDto {
  @ApiProperty({
    description: 'Order Data',
    example: '[]',
    type: [OrderResponseDto],
  })
  data: OrderResponseDto[];

  @ApiProperty({
    description: 'Total Orders',
    example: 10,
    required: true,
    minimum: 0,
  })
  @Min(0)
  @IsNumber()
  @Type(() => Number)
  @IsNotEmpty()
  total: number;

  @ApiProperty({
    description: 'Page Number',
    example: 1,
    required: true,
    minimum: 1,
  })
  @Min(1)
  @IsNumber()
  @Type(() => Number)
  @IsNotEmpty()
  page: number;

  @ApiProperty({
    description: 'Limit Per Page',
    example: 10,
    required: true,
    minimum: 1,
  })
  @Min(1)
  @IsNumber()
  @Type(() => Number)
  @IsNotEmpty()
  limit: number;
}
