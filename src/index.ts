import { createBot } from './bot/bot.js';
import { logger } from './utils/logger.js';
import { prisma } from './database/prisma.js';
import { redis } from './services/redis.js';
import { startHttpServer } from './services/httpServer.js';

const start = async () => {
  try {
    await prisma.$connect();
    await redis.ping();

    const bot = createBot();
    await bot.launch();

    startHttpServer();

    logger.info('Telegram AI assistant bot started');

    const shutdown = async () => {
      logger.info('Shutting down');
      await bot.stop();
      await prisma.$disconnect();
      await redis.quit();
      process.exit(0);
    };

    process.once('SIGINT', shutdown);
    process.once('SIGTERM', shutdown);
  } catch (error) {
    logger.error({ error }, 'Failed to start application');
    process.exit(1);
  }
};

void start();
