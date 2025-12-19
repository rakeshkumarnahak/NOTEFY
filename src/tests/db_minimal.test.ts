import 'dotenv/config';
import prisma from '../config/prisma';

describe('Simple DB Test', () => {
    afterAll(async () => {
        await prisma.$disconnect();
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
