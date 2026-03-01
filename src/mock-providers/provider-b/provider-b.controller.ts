import { Controller, Get } from '@nestjs/common';
import { MockProvidersService } from '../mock-providers.service';

@Controller('mock-api/provider-b')
export class ProviderBController {
    constructor(private readonly mockProvidersService: MockProvidersService) { }

    @Get('inventory')
    getInventory() {
        return this.mockProvidersService.getProductsB();
    }
}
