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
import { ProductsService } from './products.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RoleGuard } from 'src/common/guards/role-auth.guard';
import { Role } from '@prisma/client';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
} from '@nestjs/swagger';
import { Roles } from 'src/common/decorators/roles.decorators';
import { CreateProductDto } from 'src/dto/product/create-product.dto';
import { ProductResponseDto } from 'src/dto/product/product-response.dto';
import { ApiTags } from '@nestjs/swagger';
import { QueryProductDto } from 'src/dto/product/product-query-dto';
import { UpdateProductDto } from 'src/dto/product/update-product.dto';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}
  @Post()
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create a new product' })
  @ApiBearerAuth('JWT-auth')
  @ApiBody({ type: CreateProductDto })
  @ApiResponse({
    status: 201,
    description: 'Product created successfully',
    type: ProductResponseDto,
  })
  @ApiResponse({ status: 409, description: 'sku already exists' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden -role Admin required' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async CreateProduct(
    @Body() createProductDto: CreateProductDto,
  ): Promise<ProductResponseDto> {
    return await this.productsService.createProduct(createProductDto);
  }

  @Get()
  @ApiOperation({ summary: 'get all products optional filters' })
  @ApiResponse({
    status: 200,
    description: 'get all products',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: {
            $ref: '#/components/schemas/ProductResponseDto',
          },
        },
        meta: {
          type: 'object',
          properties: {
            total: {
              type: 'number',
              example: 10,
            },
            page: {
              type: 'number',
              example: 1,
            },
            limit: {
              type: 'number',
              example: 10,
            },
            totalPages: {
              type: 'number',
              example: 1,
            },
          },
        },
      },
    },
  })
  async getAllProducts(@Query() queryDto: QueryProductDto): Promise<{
    data: ProductResponseDto[];
    meta: { total: number; page: number; limit: number; totalPages: number };
  }> {
    return await this.productsService.getAllProducts(queryDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get the product by product id' })
  @ApiResponse({
    status: 200,
    description: 'product fetched successfully',
    type: ProductResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'product not found',
  })
  @ApiResponse({
    status: 500,
    description: 'internal server error',
  })
  @ApiParam({
    name: 'id',
    description: 'product id',
    type: 'string',
  })
  async getProductById(@Param('id') id: string): Promise<ProductResponseDto> {
    return await this.productsService.getProductById(id);
  }

  //update product by id
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update the existing products' })
  @ApiBearerAuth('JWT-auth')
  @ApiParam({
    name: 'id',
    description: 'product id',
  })
  @ApiBody({ type: UpdateProductDto })
  @ApiResponse({
    status: 200,
    description: 'product updated successfully',
    type: ProductResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'product not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden -role Admin required',
  })
  @ApiResponse({
    status: 409,
    description: 'sku already exists',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async updateProduct(
    @Param('id') id: string,
    updateProductDto: UpdateProductDto,
  ) {
    return await this.productsService.updateProduct(id, updateProductDto);
  }

  //Update Patch the product Stock

  @Patch(':id/stock')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update the product stock' })
  @ApiBearerAuth('JWT-auth')
  @ApiParam({
    name: 'id',
    description: 'product id',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        quantity: {
          type: 'number',
          description:
            'product quantity (positive to add stock and negative to reduce stock)',
        },
      },
      required: ['quantity'],
    },
  })
  @ApiResponse({
    status: 200,
    description: 'stock updated successfully',
    type: ProductResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'product not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden -role Admin required',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async updateProductStock(
    @Param('id') id: string,
    @Body('quantity') quantity: number,
  ): Promise<ProductResponseDto> {
    return await this.productsService.updateProductStock(id, quantity);
  }

  //Delete Product

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete the Product' })
  @ApiBearerAuth('JWT-auth')
  @HttpCode(HttpStatus.OK)
  @ApiParam({
    name: 'id',
    description: 'product id',
  })
  @ApiResponse({
    status: 200,
    description: 'product deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'product not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 400,
    description: 'Cannot delete product in active order ',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden -role Admin required',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async deleteProduct(@Param('id') id: string): Promise<{ message: string }> {
    return await this.productsService.deleteProduct(id);
  }
}
