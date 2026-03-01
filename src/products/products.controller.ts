import { Controller, Get, Query, Param, Sse, MessageEvent } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ApiTags, ApiOperation, ApiQuery, ApiParam } from '@nestjs/swagger';
import { Observable, interval } from 'rxjs';
import { map, mergeMap } from 'rxjs/operators';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
    constructor(
        private readonly productsService: ProductsService,
        private readonly prisma: PrismaService
    ) { }

    @Get()
    @ApiOperation({ summary: 'Get a paginated list of aggregated products' })
    @ApiQuery({ name: 'name', required: false, type: String })
    @ApiQuery({ name: 'minPrice', required: false, type: Number })
    @ApiQuery({ name: 'maxPrice', required: false, type: Number })
    @ApiQuery({ name: 'availability', required: false, type: Boolean })
    @ApiQuery({ name: 'providerId', required: false, type: String })
    @ApiQuery({ name: 'skip', required: false, type: Number, description: 'Pagination offset' })
    @ApiQuery({ name: 'take', required: false, type: Number, description: 'Pagination limit' })
    findAll(
        @Query('skip') skip?: string,
        @Query('take') take?: string,
        @Query('name') name?: string,
        @Query('minPrice') minPrice?: string,
        @Query('maxPrice') maxPrice?: string,
        @Query('availability') availability?: string,
        @Query('providerId') providerId?: string,
    ) {
        return this.productsService.findAll({
            skip: skip ? parseInt(skip, 10) : undefined,
            take: take ? parseInt(take, 10) : undefined,
            name,
            minPrice: minPrice ? parseFloat(minPrice) : undefined,
            maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
            availability: availability === 'true' ? true : availability === 'false' ? false : undefined,
            providerId,
        });
    }

    @Get('changes')
    @ApiOperation({ summary: 'Get recent price/availability changes' })
    @ApiQuery({ name: 'since', required: true, description: 'ISO string date, e.g., 2024-01-01T00:00:00Z' })
    findChanges(@Query('since') since: string) {
        if (!since) {
            throw new Error('Query parameter "since" is required.');
        }
        const sinceDate = new Date(since);
        return this.productsService.findChanges(sinceDate);
    }

    @Sse('stream')
    @ApiOperation({ summary: 'Server-Sent Events for real-time product updates' })
    stream(): Observable<MessageEvent> {
        // Poll top 10 most recently updated products every 3 seconds to push to client
        return interval(3000).pipe(
            mergeMap(async () => {
                const topRecentlyUpdated = await this.prisma.product.findMany({
                    orderBy: { lastUpdated: 'desc' },
                    take: 10,
                    include: { provider: true }
                });
                return { data: topRecentlyUpdated };
            }),
            map((event) => ({
                data: event.data,
                type: 'message'
            }))
        );
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get details of a specific product with its price history' })
    @ApiParam({ name: 'id', description: 'Product UUID' })
    findOne(@Param('id') id: string) {
        return this.productsService.findOne(id);
    }
}
