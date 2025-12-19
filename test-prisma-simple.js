require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
    log: ['query', 'info', 'warn', 'error'],
});

async function main() {
    console.log('Testing Prisma connection and write...');
    console.log('DATABASE_URL:', process.env.DATABASE_URL ? 'Found' : 'Not found');

    try {
        // Test connection
        console.log('\n1. Testing connection...');
        await prisma.$connect();
        console.log('✓ Connected successfully');

        // Test write
        console.log('\n2. Testing write operation...');
        const timestamp = Date.now();
        const user = await prisma.user.create({
            data: {
                username: `test_${timestamp}`,
                email: `test_${timestamp}@example.com`,
                password: 'test_password_hash'
            }
        });
        console.log('✓ User created:', user.id);

        // Test read
        console.log('\n3. Testing read operation...');
        const foundUser = await prisma.user.findUnique({
            where: { id: user.id }
        });
        console.log('✓ User found:', foundUser.username);

        // Cleanup
        console.log('\n4. Cleaning up...');
        await prisma.user.delete({
            where: { id: user.id }
        });
        console.log('✓ User deleted');

        console.log('\n✅ All tests passed!');

    } catch (error) {
        console.error('\n❌ Error:', error.message);
        console.error('Full error:', error);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

main();
