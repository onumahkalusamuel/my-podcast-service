import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  process.env.PROCESS_JOBS = 'true';
  const app = await NestFactory.createApplicationContext(AppModule);

  const logger = new Logger('Worker');
  logger.log('Worker process started and listening for jobs...');

  // Handle graceful shutdown
  process.on('SIGTERM', async () => {
    logger.log('SIGTERM signal received: closing worker...');
    await app.close();
    process.exit(0);
  });

  process.on('SIGINT', async () => {
    logger.log('SIGINT signal received: closing worker...');
    await app.close();
    process.exit(0);
  });
}

void bootstrap();
