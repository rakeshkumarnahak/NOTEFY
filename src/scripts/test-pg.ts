import 'dotenv/config';
import { Client } from 'pg';

async function main() {
  console.log('Testing raw PG connection...');
  const connectionString = process.env.DATABASE_URL;
  
  if (!connectionString) {
    console.error('No DATABASE_URL found in env');
    process.exit(1);
  }

  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false } // Typical for Neon/cloud DBs
  });

  try {
    await client.connect();
    console.log('Successfully connected to PG!');
    const res = await client.query('SELECT NOW()');
    console.log('Current time from DB:', res.rows[0]);
    await client.end();
  } catch (err) {
    console.error('Connection error:', err);
    process.exit(1);
  }
}

main();
