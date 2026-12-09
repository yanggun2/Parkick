import { PrismaClient } from '../src/generated/prisma/client.js';
import { seedLocalDevelopment } from '../prisma/seed.js';

const database = new URL(process.env.DATABASE_URL ?? '');
if (database.protocol !== 'postgresql:' || database.hostname !== 'db'
  || database.port !== '5432' || database.username !== 'parkick'
  || database.pathname !== '/parkick') {
  throw new Error('Docker seed requires the isolated Compose database.');
}

const client = new PrismaClient();
try {
  await seedLocalDevelopment(client);
  console.info('Parkick Compose demo data initialized.');
} finally {
  await client.$disconnect();
}
