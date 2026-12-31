import { createApp } from './app';
import { env } from './config/env';
import { logger } from './lib/logger';
import { prisma } from './lib/prisma';
import { connectRedis, redis } from './lib/redis';
import { connectKafkaProducer, disconnectKafka } from './lib/kafka';
import { startKafkaConsumers } from './events/consumers';

async function bootstrap() {
  await connectRedis();
  await connectKafkaProducer();
  const stopConsumers = await startKafkaConsumers();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info(`MyoTrack API listening on http://localhost:${env.PORT}/api/v1 (Docs: /api/docs)`);
  });

  const shutdown = async (signal: string) => {
    logger.info({ signal }, 'Shutting down gracefully...');
    server.close();
    await stopConsumers();
    await disconnectKafka();
    await prisma.$disconnect();
    redis.disconnect();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

bootstrap().catch(err => {
  logger.error({ err }, 'Fatal startup error');
  process.exit(1);
});
