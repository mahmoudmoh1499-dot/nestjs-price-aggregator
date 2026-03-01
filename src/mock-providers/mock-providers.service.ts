import { Injectable } from '@nestjs/common';

@Injectable()
export class MockProvidersService {
    private productsA = [
        { id: 'a-1', title: 'Digital Course: NestJS', price: 99.99, inStock: true, lastUpdate: new Date() },
        { id: 'a-2', title: 'E-book: TypeScript Pro', price: 29.50, inStock: true, lastUpdate: new Date() },
        { id: 'a-3', title: 'Software License: IDE', price: 150.00, inStock: false, lastUpdate: new Date() },
    ];

    private productsB = [
        { productCode: 'b-100', name: 'Digital Art Pack', amount: 15.00, status: 'AVAILABLE', lastModified: new Date() },
        { productCode: 'b-200', name: 'Stock Music Bundle', amount: 45.99, status: 'UNAVAILABLE', lastModified: new Date() },
    ];

    private productsC = [
        { guid: 'c-abc-123', description: 'Cloud Storage 1TB (1yr)', cost: 120.00, available: true, updatedAt: new Date() },
        { guid: 'c-def-456', description: 'VPN Subscription (1yr)', cost: 60.00, available: true, updatedAt: new Date() },
        { guid: 'c-ghi-789', description: 'Password Manager Pro', cost: 12.00, available: true, updatedAt: new Date() },
        { guid: 'c-jkl-012', description: 'Legacy Software', cost: 5.00, available: false, updatedAt: new Date() },
    ];

    constructor() {
        // Periodically mutate data to simulate real-time changes
        setInterval(() => this.mutateData(), 5000);
    }

    private mutateData() {
        const mutatePrice = (price: number) => {
            const change = (Math.random() - 0.5) * 5; // Change between -2.5 and +2.5
            return Math.max(1, price + change); // Ensure price doesn't go below 1
        };

        const mutateAvailability = (current: boolean) => {
            return Math.random() > 0.9 ? !current : current; // 10% chance to flip availability
        };

        this.productsA = this.productsA.map(p => ({
            ...p,
            price: Math.random() > 0.7 ? mutatePrice(p.price) : p.price,
            inStock: mutateAvailability(p.inStock),
            lastUpdate: new Date()
        }));

        this.productsB = this.productsB.map(p => ({
            ...p,
            amount: Math.random() > 0.7 ? mutatePrice(p.amount) : p.amount,
            status: mutateAvailability(p.status === 'AVAILABLE') ? 'AVAILABLE' : 'UNAVAILABLE',
            lastModified: new Date()
        }));

        this.productsC = this.productsC.map(p => ({
            ...p,
            cost: Math.random() > 0.7 ? mutatePrice(p.cost) : p.cost,
            available: mutateAvailability(p.available),
            updatedAt: new Date()
        }));
    }

    getProductsA() {
        return this.productsA;
    }

    getProductsB() {
        return this.productsB;
    }

    getProductsC() {
        return this.productsC;
    }
}
