import { Injectable, NotFoundException } from '@nestjs/common';
import {
  Order,
  OrderItem,
  OrderStatus,
  Prisma,
  Products,
  User,
} from '@prisma/client';
import { randomUUID } from 'crypto';
import { NotFoundError } from 'rxjs';
import { CreateOrderDto } from 'src/dto/order/create-order.dto';
import {
  OrderApiResponseDto,
  OrderResponseDto,
} from 'src/dto/order/order-response.dto';
import { QueryOrderDto } from 'src/dto/order/query-order-dto';
import { UpdateOrderDto } from 'src/dto/order/update-order.dto';
import { ProductResponseDto } from 'src/dto/product/product-response.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async createOrder(
    createOrderDto: CreateOrderDto,
    userId: string,
  ): Promise<OrderApiResponseDto<OrderResponseDto>> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) {
      throw new Error('User not found');
    }

    const { orderItems, shippingAddress, billingAddress } = createOrderDto;

    for (const item of orderItems) {
      const product = await this.prisma.products.findUnique({
        where: { id: item.productId },
      });
      if (!product) {
        throw new Error(`Product not found ${item.productId}`);
      }
      if (product.stock < item.quantity) {
        throw new Error(
          `Insufficient stock for product ${item.productId} available stock ${product.stock} requested stock ${item.quantity}`,
        );
      }
    }
    const total = orderItems.reduce(
      (total, item) => total + item.quantity * item.price,
      0,
    );

    const latestCart = await this.prisma.cart.findFirst({
      where: { userId: userId, checkedOut: false },
      orderBy: { createdAt: 'desc' },
    });
    if (!latestCart) {
      throw new Error('Cart not found');
    }

    const order = await this.prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          userId,
          // orderNumber: randomUUID(),
          orderStatus: OrderStatus.PENDING,
          totalAmount: total,
          cartId: latestCart.id,
          shippingAddress,
          billingAddress,
          orderItems: {
            create: orderItems.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
              size: item.size,
            })),
          },
        },
        include: {
          orderItems: {
            include: {
              product: true,
            },
          },
          user: true,
        },
      });
      for (const item of orderItems) {
        await tx.products.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }
      await tx.cart.delete({
        where: { id: latestCart.id },
      });
      return newOrder;
    });
    return this.wrap(order);
  }

  //get all orders admin only
  async getAllOrders(queryOrderDto: QueryOrderDto): Promise<{
    data: OrderResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    const page = queryOrderDto.page || 1;
    const limit = queryOrderDto.limit || 10;
    const status = queryOrderDto.status;
    const search = queryOrderDto.search;
    const where: any = {};
    if (status) {
      where.orderStatus = status;
    }
    if (search) {
      where.OR = [
        { orderNumber: search, mode: 'insensitive' },
        { user: { email: search } },
        { id: { contains: search, mode: 'insensitive' } },
        {
          orderItems: {
            product: { name: { contains: search, mode: 'insensitive' } },
          },
        },
      ];
    }
    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          orderItems: {
            include: {
              product: true,
            },
          },
          user: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count({ where }),
    ]);
    return {
      data: orders.map((order) => this.mapp(order)),
      total,
      page,
      limit,
    };
  }

  //user get his own orders

  async getUserOrders(userId: string, queryOrderDto: QueryOrderDto) {
    const { page = 1, limit = 10, search, status } = queryOrderDto;
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) {
      throw new Error('User not found');
    }

    const where: any = {};
    if (status) {
      where.orderStatus = status;
    }
    if (search) {
      where.OR = [
        { orderNumber: search, mode: 'insensitive' },
        { user: { email: search } },
        { id: { contains: search, mode: 'insensitive' } },
        {
          orderItems: {
            product: { name: { contains: search, mode: 'insensitive' } },
          },
        },
      ];
    }
    where.userId = userId;

    const [UserOrders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          orderItems: {
            include: {
              product: true,
            },
          },
          user: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count({ where: { userId } }),
    ]);
    return {
      data: UserOrders.map((order) => this.mapp(order)),
      total,
      page,
      limit,
    };
  }

  //get order by Id for admin only

  async getOrders(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        orderItems: {
          include: {
            product: true,
          },
        },
        user: true,
      },
    });
    if (!order) {
      throw new Error('Order not found');
    }
    return this.wrap(order);
  }

  //get orders of users by orderId

  async getUserOrdersByID(id: string, userId: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const order = await this.prisma.order.findFirst({
      where: { id, userId },
      include: {
        orderItems: {
          include: {
            product: true,
          },
        },
        user: true,
      },
    });
    if (!order) {
      throw new Error('Order not found');
    }
    return this.wrap(order);
  }

  //Admin edit orders by Id
  async editOrder(id: string, updateOrderDto: UpdateOrderDto, userId?: string) {
    const where: any = { id };
    if (userId) {
      where.userId = userId;
    }
    const order = await this.prisma.order.findFirst({
      where,
    });
    if (!order) {
      throw new Error('Order not found');
    }
    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: updateOrderDto,
      include: {
        orderItems: {
          include: {
            product: true,
          },
        },
        user: true,
      },
    });
    return this.wrap(updatedOrder);
  }

  async cancelOrder(
    id: string,
    userId?: string,
  ): Promise<OrderApiResponseDto<OrderResponseDto>> {
    const where: any = { id };
    if (userId) {
      where.userId = userId;
    }
    const existingOrder = await this.prisma.order.findFirst({
      where: { id },
      include: {
        orderItems: true,
        user: true,
      },
    });
    if (!existingOrder) {
      throw new NotFoundException('Order not found with the id');
    }
    if (existingOrder.orderStatus !== 'PENDING') {
      throw new Error('Pending Orders cannot be cancelled');
    }
    const cancelled = await this.prisma.$transaction(async (tx) => {
      for (const item of existingOrder.orderItems) {
        await tx.products.update({
          where: { id: item.productId },
          data: { stock: item.quantity },
        });
      }
      return await tx.order.update({
        where: { id },
        data: { orderStatus: 'CANCELLED' },
        include: {
          orderItems: {
            include: {
              product: true,
            },
          },
          user: true,
        },
      });
    });
    return this.wrap(cancelled);
  }
  private wrap(
    order: Order & { orderItems: (OrderItem & { product: Products })[] } & {
      user: User;
    },
  ): OrderApiResponseDto<OrderResponseDto> {
    return {
      success: true,
      message: 'Order created successfully',
      data: this.mapp(order),
    };
  }
  private mapp(
    order: Order & { orderItems: (OrderItem & { product: Products })[] } & {
      user: User;
    },
  ): OrderResponseDto {
    return {
      id: order.id,
      userId: order.userId,
      orderNumber: order.orderNumber,
      orderStatus: order.orderStatus,
      totalAmount: Number(order.totalAmount),
      shippingAddress: order.shippingAddress ?? '',
      billingAddress: order.billingAddress ?? '',
      trackingNumber: order.trackingNumber,
      notes: order.notes,
      description: order.description,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      cartId: order.cartId,
      orderItems: order.orderItems.map((item: any) => ({
        id: item.id,
        orderId: item.orderId,
        productId: item.productId,
        productName: item.product?.name ?? '',
        quantity: item.quantity,
        price: Number(item.price),
        subTotal: Number(item.price) * item.quantity,
        size: item.size,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      })),
      ...(order.user && {
        userEmail: order.user.email,
        userName:
          `${order.user.firstName || ''} ${order.user.lastName || ''}`.trim(),
      }),
    };
  }
}
