import { config } from 'dotenv';
import fs from 'fs';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

// Загружаем переменные окружения из .env.local (если есть) и .env
if (fs.existsSync('.env.local')) {
  config({ path: '.env.local' });
}
config();

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// В Prisma 7 требуется использовать adapter для прямого подключения к БД
// URL для миграций читается из prisma.config.ts
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is not set');
}

// Используем официальный адаптер @prisma/adapter-pg с драйвером pg
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  adapter,
});

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}