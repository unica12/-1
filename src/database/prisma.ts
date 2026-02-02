import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger.js';

const prismaClient = new PrismaClient({
  log: [
    { emit: 'event', level: 'error' },
    { emit: 'event', level: 'warn' }
  ]
});

prismaClient.$on('error', (event) => {
  logger.error({ event }, 'Prisma error');
});

prismaClient.$on('warn', (event) => {
  logger.warn({ event }, 'Prisma warning');
});

export const prisma = prismaClient;
