import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { TransformInterceptor } from './common/interceptors/transform.interceptor.js';
import { RequestMethod } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  const configService = app.get<ConfigService>(ConfigService);

  app.setGlobalPrefix('api', {
    exclude: [
      {
        path: ':code',
        method: RequestMethod.GET,
      },
    ],
  });
  app.useGlobalInterceptors(new TransformInterceptor());

  const config = new DocumentBuilder()
    .setTitle('Url Shortener BE API')
    .setDescription('API Documentation')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api-docs', app, document);

  const port = configService.get<number>('PORT') ?? 3001;
  const host = configService.get<string>('HOST') ?? `localhost`;

  await app.listen(port);

  console.log(`API connect at: http://${host}:${port}/api`);
  console.log(`Swagger: http://${host}:${port}/api-docs`);
}
await bootstrap();
