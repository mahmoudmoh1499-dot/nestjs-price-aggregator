import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding providers...');

    const providers = [
        {
            id: 'provider-a-id',
            name: 'Mock Provider A',
            baseUrl: 'http://localhost:3000/mock-api/provider-a',
        },
        {
            id: 'provider-b-id',
            name: 'Mock Provider B',
            baseUrl: 'http://localhost:3000/mock-api/provider-b',
        },
        {
            id: 'provider-c-id',
            name: 'Mock Provider C',
            baseUrl: 'http://localhost:3000/mock-api/provider-c',
        },
    ];

    for (const provider of providers) {
        await prisma.provider.upsert({
            where: { id: provider.id },
            update: provider,
            create: provider,
        });
    }

    console.log('Seeding completed.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
