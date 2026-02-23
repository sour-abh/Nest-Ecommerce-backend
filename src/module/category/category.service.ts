import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateCategoryDto } from '../../dto/category/create-category.dto';
import { CategoryResponseDto } from '../../dto/category/category-response.dto';
import { Category, Prisma } from '@prisma/client';
import { QueryCategoryDto } from '../../dto/category/query-category.dto';
import { UpdateCategoryDto } from 'src/dto/category/update-category-dto';
import { Result } from 'pg';

@Injectable()
export class CategoryService {
  constructor(private prisma: PrismaService) {}

  async createCategory(userId: string, createCategoryDto: CreateCategoryDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User Not Found');
    }
    const { name, slug, ...rest } = createCategoryDto;
    const categorySlug = slug
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]/g, '');
    const existingCategory = await this.prisma.category.findUnique({
      where: { slug: categorySlug },
    });
    if (existingCategory) {
      throw new BadRequestException('Category Already Exists' + categorySlug);
    }
    const Category = await this.prisma.category.create({
      data: {
        name: name,
        slug: categorySlug,
        ...rest,
      },
    });

    return this.formatCategory(Category, 0);
  }

  async getAllCategory(query: QueryCategoryDto): Promise<{
    data: CategoryResponseDto[];
    meta: { total: number; page: number; limit: number; totalPages: number };
  }> {
    const { page = 1, limit = 10, search, isActive } = query;
    const where: Prisma.CategoryWhereInput = {};
    if (isActive !== undefined) {
      where.isActive = isActive;
    }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
      ];
    }
    const total = await this.prisma.category.count({ where });
    const categories = await this.prisma.category.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { products: true } },
      },
    });

    return {
      data: categories.map((category) =>
        this.formatCategory(category, category._count.products),
      ),
      meta: {
        total: total,
        page: page,
        limit: limit,
        totalPages: Math.ceil(categories.length / limit),
      },
    };
  }

  async findOne(id: string): Promise<CategoryResponseDto> {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        _count: { select: { products: true } },
      },
    });
    if (!category) {
      throw new NotFoundException('Category Not Found');
    }
    return this.formatCategory(category, category._count.products);
  }

  async findBySlug(slug: string): Promise<CategoryResponseDto> {
    const category = await this.prisma.category.findUnique({
      where: { slug },
      include: {
        _count: { select: { products: true } },
      },
    });
    if (!category) {
      throw new NotFoundException('Category Not Found');
    }
    return this.formatCategory(category, category._count.products);
  }

  async updateCategory(id: string, updateCategoryDto: UpdateCategoryDto) {
    const existingCategory = await this.prisma.category.findUnique({
      where: { id },
    });
    if (!existingCategory) {
      throw new NotFoundException('Category Not Found');
    }
    if (
      updateCategoryDto &&
      updateCategoryDto.slug &&
      updateCategoryDto.slug
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w-]/g, '') !== existingCategory.slug
    ) {
      const slugTaken = await this.prisma.category.findUnique({
        where: {
          slug: updateCategoryDto.slug
            .toLowerCase()
            .trim()
            .replace(/\s+/g, '-')
            .replace(/[^\w-]/g, ''),
        },
      });
      if (slugTaken) {
        throw new ConflictException(
          `Category slug with ${updateCategoryDto.slug} Already Exists`,
        );
      }
    }
    const updatedCategory = await this.prisma.category.update({
      where: { id },
      data: updateCategoryDto,
      include: {
        _count: { select: { products: true } },
      },
    });
    return this.formatCategory(
      updatedCategory,
      Number(updatedCategory._count.products),
    );
  }

  async deleteCategory(id: string) {
    const existingCategory = await this.prisma.category.findUnique({
      where: { id },
      include: {
        _count: { select: { products: true } },
      },
    });
    if (!existingCategory) {
      throw new NotFoundException('Category Not Found');
    }
    if (existingCategory._count.products > 0) {
      throw new BadRequestException(
        `Category Cannot Be Deleted Because It Has ${existingCategory._count.products} Products remove products or reassign to different category`,
      );
    }
    const category = await this.prisma.category.delete({
      where: { id },
    });
    return { message: 'Category Deleted Successfully' };
  }

  private formatCategory(
    category: Category,
    productCount: number,
  ): CategoryResponseDto {
    return {
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      imageUrl: category.imageUrl,
      isActive: category.isActive,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
      productCount,
    };
  }
}
