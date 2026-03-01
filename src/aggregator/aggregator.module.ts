import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { AggregatorService } from './aggregator.service';

@Module({
  imports: [HttpModule],
  providers: [AggregatorService],
})
export class AggregatorModule { }
