import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { CacheModule } from '@nestjs/cache-manager';
import { ScheduleModule } from '@nestjs/schedule';
import * as joi from 'joi';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { dataSourceOptions } from './database/data-source';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { ContactsModule } from './modules/contacts/contacts.module';
import { LeadsModule } from './modules/leads/leads.module';
import { OpportunitiesModule } from './modules/opportunities/opportunities.module';
import { ProductsModule } from './modules/products/products.module';
import { ServicesModule } from './modules/services/services.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { OrdersModule } from './modules/orders/orders.module';
import { InvoicingModule } from './modules/invoicing/invoicing.module';
import { SuppliersModule } from './modules/suppliers/suppliers.module';
import { ReportingModule } from './modules/reporting/reporting.module';
import { AiModule } from './modules/ai/ai.module';
import { IntegrationsModule } from './modules/integrations/integrations.module';
import { ShipmentsModule } from './modules/shipments/shipments.module';
import { ContractsModule } from './modules/contracts/contracts.module';
import { WorkflowsModule } from './modules/workflows/workflows.module';
import { AgentsModule } from './modules/agents/agents.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: joi.object({
        NODE_ENV: joi.string().valid('development', 'production', 'test').default('development'),
        PORT: joi.number().default(4000),
        DATABASE_URL: joi.string().required(),
        JWT_SECRET: joi.string().required(),
        JWT_REFRESH_SECRET: joi.string().required(),
        JWT_EXPIRATION: joi.string().default('7d'),
        JWT_REFRESH_EXPIRATION: joi.string().default('30d'),
        OPENAI_API_KEY: joi.string().optional(),
        FRONTEND_URL: joi.string().default('http://localhost:5173'),
        REDIS_URL: joi.string().default('redis://localhost:6379'),
      }),
      validationOptions: {
        allowUnknown: true,
        abortEarly: false,
      },
    }),

    // Database
    TypeOrmModule.forRoot(dataSourceOptions),

    // Cache
    CacheModule.registerAsync({
      isGlobal: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const redisUrl = new URL(configService.get('REDIS_URL'));
        return {
          isGlobal: true,
          store: 'redis',
          host: redisUrl.hostname,
          port: parseInt(redisUrl.port || '6379'),
        };
      },
    }),

    // Task Scheduling
    ScheduleModule.forRoot(),

    // Message Queue
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const redisUrl = configService.get('REDIS_URL');
        return {
          defaultJobOptions: {
            attempts: 3,
            backoff: {
              type: 'exponential',
              delay: 2000,
            },
            removeOnComplete: true,
          },
          redis: redisUrl,
        };
      },
    }),

    // Feature Modules
    AuthModule,
    UsersModule,
    ContactsModule,
    LeadsModule,
    OpportunitiesModule,
    ProductsModule,
    ServicesModule,
    InventoryModule,
    ShipmentsModule,
    OrdersModule,
    InvoicingModule,
    SuppliersModule,
    ContractsModule,
    WorkflowsModule,
    AgentsModule,
    ReportingModule,
    AiModule,
    IntegrationsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
