import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
} from '@nestjs/swagger';
import { StrictThrottle } from 'src/common/decorators/custom-throttle-decorator';
import { CreatePaymentDto } from 'src/dto/payment/create-payment.dto';
import {
  PaymentApiResponseDto,
  PaymentResponseDto,
} from 'src/dto/payment/payment-response.dto';
import { GetUser } from 'src/common/decorators/get-user.decorator';
import { ConfirmPaymentDto } from 'src/dto/payment/confirm-payment.dto';
import { RoleGuard } from 'src/common/guards/role-auth.guard';
import { Roles } from 'src/common/decorators/roles.decorators';
import { Role } from '@prisma/client';

@Controller('payments')
@UseGuards(JwtAuthGuard)
@ApiTags('Payments')
@ApiBearerAuth('JWT-auth')
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}
  @Post('create-intent')
  @ApiOperation({ summary: 'create payment intent' })
  @StrictThrottle()
  @ApiCreatedResponse({
    description: 'payment intent created successfully',
    type: PaymentResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid data',
  })
  @ApiForbiddenResponse({
    description: 'Forbidden',
  })
  @ApiNotFoundResponse({
    description: 'Not found',
  })
  @ApiTooManyRequestsResponse({
    description: 'Too many requests',
  })
  @ApiResponse({
    status: 200,
    description: 'payment intent created successfully',
    type: PaymentResponseDto,
  })
  async createPaymentIntent(
    @Body() createPaymentDto: CreatePaymentDto,
    @GetUser('id') userId: string,
  ) {
    return await this.paymentsService.CreatePayment(createPaymentDto, userId);
  }

  @Post('Confirm')
  @ApiOperation({ summary: 'confirm the payment' })
  @StrictThrottle()
  @ApiCreatedResponse({
    description: 'payment intent created successfully',
    type: PaymentResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid data',
  })
  @ApiForbiddenResponse({
    description: 'Forbidden',
  })
  @ApiNotFoundResponse({
    description: 'Not found',
  })
  @ApiTooManyRequestsResponse({
    description: 'Too many requests',
  })
  @ApiResponse({
    status: 200,
    description: 'payment intent created successfully',
    type: PaymentApiResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Payment not found or already completed',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden',
  })
  @ApiResponse({
    status: 404,
    description: 'Not found',
  })
  @ApiResponse({
    status: 429,
    description: 'Too many requests',
  })
  @ApiBody({
    type: ConfirmPaymentDto,
  })
  async confirmPayment(
    @Body() confirmPaymentDto: ConfirmPaymentDto,
    @GetUser('id') userId: string,
  ) {
    return await this.paymentsService.ConfirmPayment(confirmPaymentDto, userId);
  }

  @Get()
  // @UseGuards(JwtAuthGuard,RoleGuard)
  // @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'get all payments' })
  @StrictThrottle()
  @ApiCreatedResponse({
    description: 'payment intents fetched successfully',
    type: PaymentResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid data',
  })
  @ApiForbiddenResponse({
    description: 'Forbidden',
  })
  @ApiNotFoundResponse({
    description: 'Not found',
  })
  @ApiTooManyRequestsResponse({
    description: 'Too many requests',
  })
  @ApiResponse({
    status: 200,
    description: 'payment intents fetched successfully',
    type: PaymentResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Payment not found or already completed',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden',
  })
  @ApiResponse({
    status: 404,
    description: 'Not found',
  })
  @ApiResponse({
    status: 429,
    description: 'Too many requests',
  })
  async getAllPayments(@GetUser('id') userId: string) {
    return await this.paymentsService.GetAllPayments(userId);
  }

  // get payment by id
  @Get(':id')
  //   @UseGuards(JwtAuthGuard, RoleGuard)
  //   @Roles(Role.ADMIN)
  @ApiOperation({ description: 'get payment by id' })
  @ApiCreatedResponse({
    description: 'payment fetched successfully',
    type: PaymentResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid data',
  })
  @ApiForbiddenResponse({
    description: 'Forbidden',
  })
  @ApiNotFoundResponse({
    description: 'Not found',
  })
  @ApiTooManyRequestsResponse({
    description: 'Too many requests',
  })
  @ApiResponse({
    status: 200,
    description: 'payment fetched successfully',
    type: PaymentResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Payment not found or already completed',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden',
  })
  @ApiResponse({
    status: 404,
    description: 'Not found',
  })
  @ApiResponse({
    status: 429,
    description: 'Too many requests',
  })
  async getPaymentById(@Param('id') id: string, @GetUser('id') userId: string) {
    return await this.paymentsService.GetPaymentById(id, userId);
  }

  //get payment by orderId

  @Get('order/:orderId')
  //   @UseGuards(JwtAuthGuard, RoleGuard)
  //   @Roles(Role.ADMIN)
  @ApiOperation({ description: 'get payment by order id' })
  @ApiCreatedResponse({
    description: 'payment fetched successfully',
    type: PaymentResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid data',
  })
  @ApiForbiddenResponse({
    description: 'Forbidden',
  })
  @ApiNotFoundResponse({
    description: 'Not found',
  })
  @ApiTooManyRequestsResponse({
    description: 'Too many requests',
  })
  @ApiResponse({
    status: 200,
    description: 'payment fetched successfully',
    type: PaymentResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Payment not found or already completed',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden',
  })
  @ApiResponse({
    status: 404,
    description: 'Not found',
  })
  @ApiResponse({
    status: 429,
    description: 'Too many requests',
  })
  async getPaymentByOrderId(
    @Param('orderId') orderId: string,
    @GetUser('id') userId: string,
  ) {
    return await this.paymentsService.GetPaymentByOrderId(orderId, userId);
  }
}
