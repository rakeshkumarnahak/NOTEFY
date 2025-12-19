import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

describe('Explicit DB Test', () => {
    let prisma: PrismaClient;

    beforeAll(() => {
        const url = process.env.DATABASE_URL;
        console.log('Using URL:', url ? 'FOUND' : 'NOT FOUND');
        prisma = new PrismaClient({
            datasources: {
                db: {
                    url: url
                }
            }
        });
    });

    afterAll(async () => {
        if (prisma) {
            await prisma.$disconnect();
        }
    });

    test('should connect to the database', async () => {
        console.log('Attempting to connect...');
        try {
            await prisma.$connect();
            console.log('Connected!');
            expect(true).toBe(true);
        } catch (error: any) {
            console.error('Connection failed:', error.message);
            throw error;
        }
    });
});
