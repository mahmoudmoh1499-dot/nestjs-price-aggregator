import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MockProvidersModule } from './mock-providers/mock-providers.module';
import { PrismaModule } from './prisma/prisma.module';
import { AggregatorModule } from './aggregator/aggregator.module';
import { ProductsModule } from './products/products.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    MockProvidersModule,
    PrismaModule,
    AggregatorModule,
    ProductsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
