import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import basicAuth from 'express-basic-auth';

async function bootstrap() {
  process.env.PROCESS_JOBS = process.env.PROCESS_JOBS || 'false';
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.setGlobalPrefix('podcast');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  /**
   * Swagger basic auth
   */
  const swaggerUser = process.env.SWAGGER_USER || 'swagger';
  const swaggerPassword = process.env.SWAGGER_PASSWORD || 'swagger';

  if (swaggerUser && swaggerPassword) {
    app.use(
      ['/docs', '/docs-json'],
      basicAuth({
        challenge: true,
        users: {
          [swaggerUser]: swaggerPassword,
        },
      }),
    );
  }

  const config = new DocumentBuilder()
    .setTitle('Lykluk Podcast API')
    .setDescription('API documentation for Lykluk Podcast API')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        in: 'header',
      },
      'bearer',
    )
    .addSecurityRequirements('bearer')
    .build();

  const document = SwaggerModule.createDocument(app, config, {
    extraModels: [],
  });

  SwaggerModule.setup('/docs', app, document);

  const port = process.env.PORT || 8000;
  await app.listen(port, '0.0.0.0');
  console.log(`Server started on port ${port}`);
}
void bootstrap();
