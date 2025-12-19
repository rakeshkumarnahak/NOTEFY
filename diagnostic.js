require('dotenv').config();
try {
    console.log('Diagnostic: Importing @prisma/client...');
    const { PrismaClient } = require('@prisma/client');
    console.log('Diagnostic: Instantiating PrismaClient with URL:', process.env.DATABASE_URL ? 'FOUND' : 'MISSING');
    const prisma = new PrismaClient({
        datasources: {
            db: {
                url: process.env.DATABASE_URL
            }
        }
    });
    console.log('Diagnostic: Success!');
} catch (e) {
    console.error('Diagnostic: Failed with error:');
    console.error(e);
    process.exit(1);
}
