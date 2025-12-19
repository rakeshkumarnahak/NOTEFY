import 'dotenv/config';

// Hack to relax SSL before Prisma loads
if (process.env.DATABASE_URL) {
    console.log('Original URL found. Modifying for loose SSL...');
    let url = process.env.DATABASE_URL;
    if (url.includes('sslmode=require')) {
        url = url.replace('sslmode=require', 'sslmode=no-verify');
        // Remove channel binding if present
        url = url.replace('&channel_binding=require', '');
        // Update env var so Prisma picks it up
        process.env.DATABASE_URL = url;
    }
}

// Now import prisma, which initializes the client using process.env
import prisma from '../config/prisma';

async function main() {
  console.log('Testing Prisma Write Operation with modified Env...');
  
  try {
    const timestamp = new Date().getTime();
    console.log(`Attempting to create user 'write_test_${timestamp}'...`);
    
    // Check connection first
    await prisma.$connect();
    console.log('Connected!');

    const user = await prisma.user.create({
      data: {
        username: `write_test_${timestamp}`,
        email: `test_${timestamp}@example.com`,
        password: 'hashed_dummy_password'
      }
    });

    console.log('Successfully created user!');
    console.log('User ID:', user.id);
    console.log('Username:', user.username);
    
    // Clean up
    console.log('Cleaning up...');
    await prisma.user.delete({
        where: { id: user.id }
    });
    console.log('Cleanup successful.');

  } catch (error) {
    console.error('Prisma Write Error:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
