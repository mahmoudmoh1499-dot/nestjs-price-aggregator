import { Controller, Get } from '@nestjs/common';
import { MockProvidersService } from '../mock-providers.service';

@Controller('mock-api/provider-c')
export class ProviderCController {
    constructor(private readonly mockProvidersService: MockProvidersService) { }

    @Get('offerings')
    getOfferings() {
        return this.mockProvidersService.getProductsC();
    }
}
