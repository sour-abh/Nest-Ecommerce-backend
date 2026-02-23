import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { ThrottlerModule } from '@nestjs/throttler';
import {
  ModerateThrottle,
  RelaxedThrottle,
} from 'src/common/decorators/custom-throttle-decorator';
import { CreateOrderDto } from 'src/dto/order/create-order.dto';
import {
  OrderApiResponseDto,
  OrderResponseDto,
  PaginatedOrderResponseDto,
} from 'src/dto/order/order-response.dto';
import { GetUser } from 'src/common/decorators/get-user.decorator';
import { RoleGuard } from 'src/common/guards/role-auth.guard';
import { Roles } from 'src/common/decorators/roles.decorators';
import { Role } from '@prisma/client';
import { QueryOrderDto } from 'src/dto/order/query-order-dto';
import { UpdateOrderDto } from 'src/dto/order/update-order.dto';
@ApiTags('Orders')
@ApiBearerAuth('JWT-auth')
@Controller('orders')
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post()
  @ModerateThrottle()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create orders' })
  @ApiBody({ type: CreateOrderDto })
  @ApiCreatedResponse({
    description: 'order placed successfully',
    type: OrderResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid data or Insufficent stock',
    type: OrderResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'cart not found or Empty',
  })
  @ApiTooManyRequestsResponse({
    description: 'Too many requests',
  })
  @ApiResponse({
    status: 200,
    description: 'order placed successfully',
    type: OrderResponseDto,
  })
  async CreateOrder(
    @Body() createOrderDto: CreateOrderDto,
    @GetUser('id') userId: string,
  ) {
    return this.ordersService.createOrder(createOrderDto, userId);
  }

  //get all orders admin only
  @Get('admin/all')
  @RelaxedThrottle()
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all orders' })
  @ApiQuery({
    name: 'status',
    required: false,
    type: String,
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'All orders',
    schema: {
      type: 'object',
      properties: {
        success: {
          type: 'boolean',
          example: true,
        },
        message: {
          type: 'string',
          example: 'All orders',
        },
        data: {
          type: 'array',
          items: {
            $ref: getSchemaPath(OrderResponseDto),
          },
        },
        total: { type: 'number', example: 10 },
        page: { type: 'number', example: 1 },
        limit: { type: 'number', example: 10 },
      },
    },
  })
  @ApiForbiddenResponse({ description: 'Admin access only' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden Admin only ',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized authenticate first ',
  })
  async getAllOrders(@Query() queryOrderDto: QueryOrderDto) {
    return this.ordersService.getAllOrders(queryOrderDto);
  }

  @Get()
  @RelaxedThrottle()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ description: 'User get his own orders' })
  @ApiResponse({
    status: 200,
    description: 'user get his own strings',
    type: PaginatedOrderResponseDto,
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
  })
  @ApiQuery({
    name: 'status',
    required: false,
    type: String,
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
  })
  async getUserOrders(
    @Query() queryOrderDto: QueryOrderDto,
    @GetUser('id') userId: string,
  ) {
    return this.ordersService.getUserOrders(userId, queryOrderDto);
  }

  //Admin get orders

  @Get('admin/:id')
  @RelaxedThrottle()
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get order by Id' })
  @ApiResponse({
    status: 200,
    description: 'Order by Id',
    type: OrderResponseDto,
  })
  @ApiForbiddenResponse({ description: 'Admin access only' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden Admin only ',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized authenticate first ',
  })
  async getOrders(@Param('id') id: string) {
    return this.ordersService.getOrders(id);
  }

  //user get own order by Id

  @Get('user/:id')
  @RelaxedThrottle()
  @ApiParam({
    name: 'id',
    type: String,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get order by Id' })
  @ApiResponse({
    status: 200,
    description: 'Order by Id',
    type: OrderResponseDto,
  })
  @ApiForbiddenResponse({ description: 'Order not found in your orders' })
  @ApiResponse({
    status: 403,
    description: 'You can only check your orders only ',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized authenticate first ',
  })
  async getUserOrdersById(
    @Param('id') id: string,
    @GetUser('id') userId: string,
  ) {
    return this.ordersService.getUserOrdersByID(id, userId);
  }

  //Admin edit userID

  @Patch('admin/:id')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Edit order by Id' })
  @ApiResponse({
    status: 200,
    description: 'Order by Id',
    type: OrderResponseDto,
  })
  @ApiForbiddenResponse({ description: 'Admin access only' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden Admin only ',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized authenticate first ',
  })
  @ApiBody({
    type: UpdateOrderDto,
  })
  @ApiOkResponse({
    description: 'order updated successfully',
    type: OrderResponseDto,
  })
  async AdminEditOrder(
    @Param('id') id: string,
    @Body() updateOrderDto: UpdateOrderDto,
  ) {
    return this.ordersService.editOrder(id, updateOrderDto);
  }

  @Patch('user/:id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'user updates the order' })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized authenticate first ',
  })
  @ApiBody({
    type: UpdateOrderDto,
  })
  @ApiOkResponse({
    description: 'order updated successfully',
    type: OrderResponseDto,
  })
  async UserEditOrder(
    @Param('id') id: string,
    @Body() updateOrderDto: UpdateOrderDto,
    @GetUser('id') userId: string,
  ) {
    return this.ordersService.editOrder(id, updateOrderDto, userId);
  }

  @Delete('admin/:id')
  @ApiOperation({ summary: 'cancel orders' })
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiParam({
    name: 'id',
    description: 'id for the product to cancel',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'order cancelled successfully',
    type: OrderApiResponseDto,
  })
  @ApiForbiddenResponse({ description: 'Admin access only' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden Admin only ',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized authenticate first ',
  })
  async AdminDeleteOrder(
    @Param('id') id: string,
  ): Promise<OrderApiResponseDto<OrderResponseDto>> {
    return this.ordersService.cancelOrder(id);
  }

  @Delete('user/:id')
  @ApiOperation({ summary: 'cancel orders' })
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiParam({
    name: 'id',
    description: 'id for the product to cancel',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'order cancelled successfully',
    type: OrderApiResponseDto,
  })
  @ApiForbiddenResponse({ description: 'Admin access only' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden Admin only ',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized authenticate first ',
  })
  async UserDeleteOrder(
    @Param('id') id: string,
    @GetUser('id') userId: string,
  ): Promise<OrderApiResponseDto<OrderResponseDto>> {
    return this.ordersService.cancelOrder(id, userId);
  }
}
