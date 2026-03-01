import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class ProductsService {
    constructor(private readonly prisma: PrismaService) { }

    async findAll(params: {
        skip?: number;
        take?: number;
        name?: string;
        minPrice?: number;
        maxPrice?: number;
        availability?: boolean;
        providerId?: string;
    }) {
        const { skip = 0, take = 10, name, minPrice, maxPrice, availability, providerId } = params;

        const where: Prisma.ProductWhereInput = {};

        if (name) {
            where.name = { contains: name, mode: 'insensitive' };
        }
        if (minPrice !== undefined || maxPrice !== undefined) {
            where.price = {};
            if (minPrice !== undefined) where.price.gte = Number(minPrice);
            if (maxPrice !== undefined) where.price.lte = Number(maxPrice);
        }
        if (availability !== undefined) {
            where.availability = String(availability) === 'true';
        }
        if (providerId) {
            where.providerId = providerId;
        }

        const [items, total] = await Promise.all([
            this.prisma.product.findMany({
                skip: Number(skip),
                take: Number(take),
                where,
                include: { provider: true },
                orderBy: { lastUpdated: 'desc' }
            }),
            this.prisma.product.count({ where })
        ]);

        return {
            data: items,
            meta: {
                total,
                skip: Number(skip),
                take: Number(take)
            }
        };
    }

    async findOne(id: string) {
        const product = await this.prisma.product.findUnique({
            where: { id },
            include: {
                provider: true,
                priceHistory: {
                    orderBy: { timestamp: 'desc' }
                }
            }
        });

        if (!product) {
            throw new NotFoundException(`Product with ID ${id} not found`);
        }

        return product;
    }

    async findChanges(since: Date) {
        return this.prisma.priceHistory.findMany({
            where: {
                timestamp: {
                    gte: since
                }
            },
            include: {
                product: {
                    include: {
                        provider: true
                    }
                }
            },
            orderBy: { timestamp: 'desc' }
        });
    }
}
