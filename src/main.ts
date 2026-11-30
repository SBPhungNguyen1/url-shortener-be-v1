// import { NestFactory } from '@nestjs/core';
// import { AppModule, ObserveInstrument } from './app.module.js';
// import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
// import { ConfigService } from '@nestjs/config';
// import { RequestMethod } from '@nestjs/common';

// async function bootstrap() {
//   const app = await NestFactory.create(AppModule, {
//     instrument: ObserveInstrument,
//   });
//   const configService = app.get<ConfigService>(ConfigService);

//   app.setGlobalPrefix('api', {
//     exclude: [
//       {
//         path: ':code',
//         method: RequestMethod.GET,
//       },
//     ],
//   });

//   // CORS
//   app.enableCors({
//     origin: ['http://localhost:3000'],
//     methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
//     allowedHeaders: ['Content-Type', 'Authorization'],
//   });

//   const config = new DocumentBuilder()
//     .setTitle('Url Shortener BE API')
//     .setDescription('API Documentation')
//     .setVersion('1.0')
//     .build();

//   const document = SwaggerModule.createDocument(app, config);

//   SwaggerModule.setup('api-docs', app, document);

//   const port = configService.get<number>('PORT') ?? 3001;
//   const host = configService.get<string>('HOST') ?? `localhost`;

//   await app.listen(port);

//   console.log(`API connect at: http://${host}:${port}/api`);
//   console.log(`Swagger: http://${host}:${port}/api-docs`);
// }
// await bootstrap();

// to deploy
import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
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

  // CORS
  const allowedOrigins = configService
    .get<string>('CORS_ORIGINS', 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('Url Shortener BE API')
    .setDescription('API Documentation')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api-docs', app, document);

  // Server
  const port = configService.get<number>('PORT') ?? 3001;
  const host = '0.0.0.0';

  await app.listen(port, host);

  console.log(`API listening on port: ${port}`);
  console.log(`Swagger: /api-docs`);
}

await bootstrap();
