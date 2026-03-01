import { Module } from '@nestjs/common';
import { MockProvidersService } from './mock-providers.service';
import { ProviderAController } from './provider-a/provider-a.controller';
import { ProviderBController } from './provider-b/provider-b.controller';
import { ProviderCController } from './provider-c/provider-c.controller';

@Module({
  providers: [MockProvidersService],
  controllers: [ProviderAController, ProviderBController, ProviderCController]
})
export class MockProvidersModule {}
