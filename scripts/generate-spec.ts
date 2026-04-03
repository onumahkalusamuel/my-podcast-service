import 'tsconfig-paths/register';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from '../src/app.module';
import * as fs from 'fs';
import * as yaml from 'yaml';

async function generateSpec() {
  console.log('🚀 Starting OpenAPI spec generation...');

  try {
    const app = await NestFactory.create(AppModule, { logger: ['error', 'warn', 'log'] });
    console.log('✅ Nest app created');

    const config = new DocumentBuilder()
      .setTitle('Lykluk Podcast API')
      .setDescription('API documentation for Lykluk Podcast API')
      .setVersion('1.0')
      .addBearerAuth(undefined, 'bearer')
      .addSecurityRequirements('bearer')
      .build();
    console.log('✅ Swagger config built');

    const document = SwaggerModule.createDocument(app, config, { extraModels: [] });
    console.log('📄 Document generated. Keys:', Object.keys(document));

    const yamlDoc = yaml.stringify(document);
    console.log('📦 YAML stringified, length:', yamlDoc.length);

    const filePath = './openapi.yaml';
    fs.writeFileSync(filePath, yamlDoc);
    console.log(`💾 Spec written to ${filePath}`);

    await app.close();
    console.log('👋 App closed. Done!');
  } catch (err) {
    console.error('❌ Error while generating spec:', err);
  }
}

void generateSpec();
