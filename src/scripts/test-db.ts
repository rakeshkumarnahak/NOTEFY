import 'dotenv/config';
import prisma from '../config/prisma';

async function main() {
  try {
    const url = process.env.DATABASE_URL;
    console.log('DATABASE_URL is:', url ? 'defined' : 'undefined');
    if (url) console.log('URL starts with:', url.substring(0, 15));
    
    console.log('Connecting to DB...');
    await prisma.$connect();
    console.log('Connected successfully.');
    
    const count = await prisma.user.count();
    console.log(`User count: ${count}`);
    
    await prisma.$disconnect();
  } catch (e) {
    console.error('DB Error:', e);
    process.exit(1);
  }
}

main();
