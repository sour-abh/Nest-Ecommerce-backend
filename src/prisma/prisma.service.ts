import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const adapter = new PrismaPg({
      connectionString: process.env.DATABASE_URL,
    });
    super({
      adapter,
      log:
        process.env.NODE_ENV === 'development'
          ? ['query', 'info', 'warn', 'error']
          : ['error'],
    });
  }
  async onModuleInit() {
    await this.$connect();
    console.log('Database Connected');
  }
  async onModuleDestroy() {
    await this.$disconnect();
    console.log('Database Disconnected');
  }

  async cleanDatabase() {
    if (process.env.NODE_ENV !== 'development') {
      throw new Error('This method cannot be run on production');
    }
    const models = Reflect.ownKeys(this).filter(
      (key) => typeof key === 'string' && !key.startsWith('_'),
    );
    return Promise.all(
      models.map((model) => {
        if (typeof model === 'string') {
          return this[model].deleteMany();
        }
      }),
    );
  }
}
