import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { HttpService } from '@nestjs/axios';
import { PrismaService } from '../prisma/prisma.service';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class AggregatorService {
    private readonly logger = new Logger(AggregatorService.name);

    constructor(
        private readonly httpService: HttpService,
        private readonly prisma: PrismaService,
    ) { }

    @Cron('*/10 * * * * *', { name: 'aggregation-cycle' }) // Every 10 seconds
    async handleCron() {
        this.logger.debug('Starting aggregation cycle...');
        try {
            const providers = await this.prisma.provider.findMany();
            if (providers.length === 0) {
                this.logger.warn('No providers found in DB. Skipping aggregation.');
                return;
            }

            const promises = providers.map(async (provider) => {
                try {
                    const suffix = provider.baseUrl.endsWith('provider-a') ? 'products' : provider.baseUrl.endsWith('provider-b') ? 'inventory' : 'offerings';
                    const endpoint = `${provider.baseUrl}/${suffix}`;
                    const response: any = await firstValueFrom(this.httpService.get(endpoint, { timeout: 5000 }));
                    return { provider, data: response.data };
                } catch (error) {
                    this.logger.error(`Failed to fetch from provider ${provider.name}: ${error.message}`);
                    throw error;
                }
            });

            const results = await Promise.allSettled(promises);

            for (const result of results) {
                if (result.status === 'fulfilled') {
                    await this.normalizeAndUpsert(result.value.provider, result.value.data);
                }
            }

            await this.markStaleProducts();
            this.logger.debug('Aggregation cycle completed.');
        } catch (e) {
            this.logger.error(`Aggregation cycle failed: ${e.message}`, e.stack);
        }
    }

    private async normalizeAndUpsert(provider: any, rawData: any[]) {
        const products = this.normalize(provider, rawData);

        for (const prod of products) {
            await this.prisma.$transaction(async (tx) => {
                const existingProduct = await tx.product.findUnique({
                    where: {
                        providerId_externalId: {
                            providerId: provider.id,
                            externalId: prod.externalId
                        }
                    }
                });

                if (!existingProduct) {
                    const newProduct = await tx.product.create({ data: prod });
                    await tx.priceHistory.create({
                        data: {
                            productId: newProduct.id,
                            price: newProduct.price,
                            availability: newProduct.availability,
                            timestamp: newProduct.lastUpdated
                        }
                    });
                } else {
                    const updatedProduct = await tx.product.update({
                        where: { id: existingProduct.id },
                        data: {
                            name: prod.name,
                            description: prod.description,
                            price: prod.price,
                            currency: prod.currency,
                            availability: prod.availability,
                            lastUpdated: prod.lastUpdated,
                            isStale: false
                        }
                    });

                    if (existingProduct.price !== prod.price || existingProduct.availability !== prod.availability) {
                        await tx.priceHistory.create({
                            data: {
                                productId: updatedProduct.id,
                                price: updatedProduct.price,
                                availability: updatedProduct.availability,
                                timestamp: updatedProduct.lastUpdated
                            }
                        });
                    }
                }
            });
        }
    }

    private normalize(provider: any, data: any[]) {
        if (provider.name.includes('Provider A')) {
            return data.map(item => ({
                externalId: String(item.id),
                providerId: provider.id,
                name: item.title,
                description: '',
                price: item.price,
                currency: 'USD',
                availability: item.inStock,
                lastUpdated: new Date(item.lastUpdate)
            }));
        } else if (provider.name.includes('Provider B')) {
            return data.map(item => ({
                externalId: String(item.productCode),
                providerId: provider.id,
                name: item.name,
                description: '',
                price: item.amount,
                currency: 'USD',
                availability: item.status === 'AVAILABLE',
                lastUpdated: new Date(item.lastModified)
            }));
        } else if (provider.name.includes('Provider C')) {
            return data.map(item => ({
                externalId: String(item.guid),
                providerId: provider.id,
                name: item.description,
                description: item.description,
                price: item.cost,
                currency: 'USD',
                availability: item.available,
                lastUpdated: new Date(item.updatedAt)
            }));
        }
        return [];
    }

    private async markStaleProducts() {
        await this.prisma.$executeRawUnsafe(`
      UPDATE "Product" 
      SET "isStale" = true 
      WHERE "lastUpdated" < NOW() - INTERVAL '30 seconds'
    `);
    }
}
