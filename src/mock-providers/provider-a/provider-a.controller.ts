import { Controller, Get } from '@nestjs/common';
import { MockProvidersService } from '../mock-providers.service';

@Controller('mock-api/provider-a')
export class ProviderAController {
    constructor(private readonly mockProvidersService: MockProvidersService) { }

    @Get('products')
    getProducts() {
        return this.mockProvidersService.getProductsA();
    }
}
