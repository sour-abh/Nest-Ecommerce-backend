import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Category, Prisma, Products } from '@prisma/client';
import { CreateProductDto } from 'src/dto/product/create-product.dto';
import { QueryProductDto } from 'src/dto/product/product-query-dto';
import { ProductResponseDto } from 'src/dto/product/product-response.dto';
import { UpdateProductDto } from 'src/dto/product/update-product.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async createProduct(
    createProductDto: CreateProductDto,
  ): Promise<ProductResponseDto> {
    const existingProductSku = await this.prisma.products.findUnique({
      where: { sku: createProductDto.sku },
    });
    if (existingProductSku) {
      throw new ConflictException(
        `Product sku ${createProductDto.sku} already exists`,
      );
    }

    const { ...productData } = createProductDto;
    const product = await (this.prisma.products as any).create({
      data: {
        ...productData,
        price: new Prisma.Decimal(createProductDto.price),
        comparePrice: createProductDto.comparePrice
          ? new Prisma.Decimal(createProductDto.comparePrice)
          : null,
        imageUrl: createProductDto.imageUrl || [],
        sizes: createProductDto.sizes || [],
      },
      include: {
        category: true,
      },
    });
    return this.formatProduct(product);
  }

  async getAllProducts(queryDto: QueryProductDto): Promise<{
    data: ProductResponseDto[];
    meta: { total: number; page: number; limit: number; totalPages: number };
  }> {
    const { search, category, isActive } = queryDto;
    const page = queryDto.page || 1;
    const limit = queryDto.limit || 10;
    const where: Prisma.ProductsWhereInput = {};
    if (isActive) {
      where.isActive = isActive;
    }
    if (search) {
      where.OR = [
        {
          name: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          description: {
            contains: search,
            mode: 'insensitive',
          },
        },
      ];
    }
    if (category) {
      where.category = {
        name: category,
      };
    }
    const total = await this.prisma.products.count({ where });
    const products = await this.prisma.products.findMany({
      where: where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
      },
    });
    return {
      data: products.map((product) => this.formatProduct(product)),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  //get product from id
  async getProductById(id: string): Promise<ProductResponseDto> {
    const product = await this.prisma.products.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });
    if (!product) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }
    return this.formatProduct(product);
  }

  //Update Product

  async updateProduct(
    id: string,
    updateProductDto: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    const existingProduct = await this.prisma.products.findUnique({
      where: { id },
    });
    if (!existingProduct) {
      throw new NotFoundException('Product Not Found');
    }
    if (updateProductDto && updateProductDto.sku !== existingProduct.sku) {
      const skuTaken = await this.prisma.products.findUnique({
        where: { sku: updateProductDto.sku },
      });
      if (skuTaken) {
        throw new ConflictException(
          `Product sku ${updateProductDto.sku} already exists`,
        );
      }
    }

    const updateProduct = await (this.prisma.products as any).update({
      where: { id },
      data: {
        ...updateProductDto,
        price: updateProductDto?.price
          ? new Prisma.Decimal(updateProductDto.price)
          : undefined,
        comparePrice: updateProductDto?.comparePrice
          ? new Prisma.Decimal(updateProductDto.comparePrice)
          : undefined,
      },
      include: {
        category: true,
      },
    });
    return this.formatProduct(updateProduct as any);
  }

  //Update Stock
  async updateProductStock(
    id: string,
    quantity: number,
  ): Promise<ProductResponseDto> {
    const existingProduct = await this.prisma.products.findUnique({
      where: { id },
    });
    if (!quantity || typeof quantity !== 'number') {
      throw new NotFoundException('Quantity not found or not a number');
    }
    if (!existingProduct) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }
    if (quantity < 0 && existingProduct.stock < Math.abs(quantity)) {
      throw new BadRequestException(`Not enough stock available`);
    }
    const newStock = existingProduct.stock + quantity;
    if (newStock < 0) {
      throw new BadRequestException(`Not enough stock available`);
    }

    const updateProductStock = await this.prisma.products.update({
      where: { id },
      data: { stock: Number(newStock) },
      include: {
        category: true,
      },
    });
    return this.formatProduct(updateProductStock);
  }

  //Delete Product admin only

  async deleteProduct(id: string): Promise<{ message: string }> {
    const existingProduct = await this.prisma.products.findUnique({
      where: { id },
      include: {
        orderItems: true,
        cartItems: true,
      },
    });
    if (!existingProduct) {
      throw new NotFoundException(`Product b id ${id} not found`);
    }
    if (existingProduct && existingProduct.orderItems.length > 0) {
      throw new BadRequestException(
        `Cannot delete product in active order consider marking it inactive only `,
      );
    }
    const deleteProduct = await this.prisma.products.delete({
      where: { id },
    });
    return { message: `Product b id ${id} deleted successfully` };
  }
  private formatProduct(product: any): ProductResponseDto {
    return {
      id: product.id,
      name: product.name,
      description: product.description,
      price: Number(product.price),
      stock: product.stock,
      categoryId: product.categoryId,
      imageUrl: product.imageUrl,
      sizes: product.sizes,
      isActive: product.isActive,
      sku: product.sku,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
      comparePrice: product.comparePrice ? Number(product.comparePrice) : null,
      isFeatured: product.isFeatured,
      rating: product.rating,
      reviews: product.reviews,
      category: product.category?.name || '',
    };
  }
}
