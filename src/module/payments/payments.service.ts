import {
  BadRequestException,
  Get,
  Injectable,
  NotFoundException,
  Param,
  UseGuards,
} from '@nestjs/common';
import { OrderStatus, Payment, PaymentStatus, Role } from '@prisma/client';
import { CreatePaymentDto } from 'src/dto/payment/create-payment.dto';
import {
  PaymentApiResponseDto,
  PaymentResponseDto,
} from 'src/dto/payment/payment-response.dto';
import Stripe from 'stripe';
import { PrismaService } from 'src/prisma/prisma.service';
import { ConfirmPaymentDto } from 'src/dto/payment/confirm-payment.dto';
import { Roles } from 'src/common/decorators/roles.decorators';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RoleGuard } from 'src/common/guards/role-auth.guard';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiResponse,
  ApiTooManyRequestsResponse,
} from '@nestjs/swagger';

@Injectable()
export class PaymentsService {
  private stripe: Stripe;
  constructor(private prisma: PrismaService) {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
      apiVersion: '2026-01-28.clover',
    });
  }

  async CreatePayment(
    createPaymentDto: CreatePaymentDto,
    userId: string,
  ): Promise<{
    success: boolean;
    data: { clientSecret: string; paymentId: string };
    message: string;
  }> {
    const { amount, currency = 'usd', orderId } = createPaymentDto;

    const order = await this.prisma.order.findUnique({
      where: {
        id: orderId,
        userId,
      },
    });
    if (!order) {
      throw new Error('Order not found');
    }
    const existingPayment = await this.prisma.payment.findFirst({
      where: {
        orderId,
      },
    });
    if (
      existingPayment &&
      existingPayment.paymentStatus === PaymentStatus.COMPLETED
    ) {
      throw new BadRequestException('Payment already exists');
    }
    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency,
      metadata: {
        orderId,
        userId,
      },
    });

    const payment = await this.prisma.payment.create({
      data: {
        orderId,
        userId,
        amount,
        currency,
        paymentStatus: PaymentStatus.PENDING,
        transactionId: paymentIntent.id,
        paymentMethod: 'STRIPE',
      },
    });
    return this.wrap(payment, paymentIntent);
  }

  async ConfirmPayment(
    confirmPaymentDto: ConfirmPaymentDto,
    userId: string,
  ): Promise<{ success: boolean; data: PaymentResponseDto; message: string }> {
    const { orderId, paymentIntentId } = confirmPaymentDto;
    const payment = await this.prisma.payment.findFirst({
      where: { orderId },
    });
    if (!payment) {
      throw new NotFoundException(`Payment with ordrId ${orderId} not found`);
    }
    if (payment.paymentStatus === PaymentStatus.COMPLETED) {
      throw new BadRequestException('Payment already completed');
    }
    const paymentIntent =
      await this.stripe.paymentIntents.retrieve(paymentIntentId);
    if (paymentIntent.status !== 'succeeded') {
      throw new BadRequestException('Payment not completed');
    }

    const [updatedPayment] = await this.prisma.$transaction([
      this.prisma.payment.update({
        where: {
          id: payment.id,
        },
        data: {
          paymentStatus: PaymentStatus.COMPLETED,
          transactionId: paymentIntent.id,
          paymentMethod: 'STRIPE',
        },
      }),

      this.prisma.order.update({
        where: {
          id: orderId,
        },
        data: {
          orderStatus: OrderStatus.PROCESSING,
        },
      }),
    ]);

    const order = await this.prisma.order.findUnique({
      where: {
        id: orderId,
      },
    });
    if (!order) {
      throw new NotFoundException(`Order with ordrId ${orderId} not found`);
    }
    if (order?.cartId) {
      await this.prisma.cart.update({
        where: {
          id: order.cartId,
        },
        data: {
          checkedOut: true,
        },
      });
    }

    return {
      success: true,
      message: 'Payment confirmed successfully',
      data: {
        ...updatedPayment,
        amount: updatedPayment.amount.toNumber(),
        status: paymentIntent.status,
      },
    };
  }

  async GetAllPayments(userId: string): Promise<{
    success: Boolean;
    data: PaymentResponseDto[];
    message: string;
  }> {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });
    if (!user) {
      throw new NotFoundException(`User with id ${userId} not found`);
    }
    const payments = await this.prisma.payment.findMany({
      where: {
        userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    return {
      success: true,
      message: 'Payments fetched successfully',
      data: payments.map((payment) => {
        return {
          ...payment,
          amount: payment.amount.toNumber(),
          status: payment.paymentStatus,
        };
      }),
    };
  }

  async GetPaymentById(id: string, userId: string) {
    const payment = await this.prisma.payment.findFirst({
      where: {
        id,
        userId,
      },
    });
    if (!payment) {
      throw new NotFoundException(`Payment with id ${id} not found`);
    }
    return {
      success: true,
      message: 'Payment fetched successfully',
      data: {
        ...payment,
        amount: payment.amount.toNumber(),
        status: payment.paymentStatus,
      },
    };
  }

  async GetPaymentByOrderId(orderId: string, userId: string) {
    const payment = await this.prisma.payment.findFirst({
      where: {
        orderId,
        userId,
      },
    });
    if (!payment) {
      throw new NotFoundException(`Payment with orderId ${orderId} not found`);
    }
    return {
      success: true,
      message: 'Payment fetched successfully',
      data: {
        ...payment,
        amount: payment.amount.toNumber(),
        status: payment.paymentStatus,
      },
    };
  }
  private wrap(payment: Payment, paymentIntent: Stripe.PaymentIntent) {
    return {
      success: true,
      message: 'Payment created successfully',
      data: this.map(payment, paymentIntent),
    };
  }
  private map(payment: Payment, paymentIntent: Stripe.PaymentIntent) {
    return {
      ...payment,
      amount: Number(payment.amount),
      clientSecret: paymentIntent.client_secret!,
      paymentId: payment.id,
    };
  }
}
