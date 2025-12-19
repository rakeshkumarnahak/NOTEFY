import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
    log: ['query', 'info', 'warn', 'error'],
});

async function main() {
    console.log('--- Prisma Operation Test ---');
    console.log('DATABASE_URL starts with:', process.env.DATABASE_URL?.substring(0, 20));

    try {
        console.log('\n[1] Testing Connection...');
        await prisma.$connect();
        console.log('Result: CONNECTED');

        const timestamp = Date.now();
        const testEmail = `verify_${timestamp}@example.com`;
        const testUsername = `verify_${timestamp}`;

        console.log(`\n[2] Testing Create User (${testUsername})...`);
        const user = await prisma.user.create({
            data: {
                username: testUsername,
                email: testEmail,
                password: 'testpasswordhash'
            }
        });
        console.log('Result: CREATED', user.id);

        console.log('\n[3] Testing Read User...');
        const fetchedUser = await prisma.user.findUnique({
            where: { id: user.id }
        });
        console.log('Result:', fetchedUser?.username === testUsername ? 'SUCCESS' : 'FAILED');

        console.log('\n[4] Testing Create Notebook...');
        const notebook = await prisma.notebook.create({
            data: {
                title: 'Test Notebook',
                description: 'Verification testing',
                userId: user.id
            }
        });
        console.log('Result: CREATED', notebook.id);

        console.log('\n[5] Testing Create Resource...');
        const resource = await prisma.resource.create({
            data: {
                type: 'LINK',
                url: 'https://example.com',
                title: 'Test Resource',
                notebookId: notebook.id,
                userId: user.id
            }
        });
        console.log('Result: CREATED', resource.id);

        console.log('\n[6] Testing Cleanup (Delete User)...');
        // This should cascade delete notebook and resource
        await prisma.user.delete({
            where: { id: user.id }
        });
        console.log('Result: DELETED');

        console.log('\n--- VERIFICATION SUCCESSFUL ---');

    } catch (error: any) {
        console.error('\n--- VERIFICATION FAILED ---');
        console.error('Error Message:', error.message);
        if (error.code) console.error('Error Code:', error.code);
        if (error.meta) console.error('Error Meta:', error.meta);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

main();
