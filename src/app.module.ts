import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { UrlsModule } from './modules/urls/urls.module.js';
import { RedirectModule } from './modules/redirect/redirect.module.js';
import { ScheduleModule } from '@nestjs/schedule';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TransformInterceptor } from './common/interceptors/transform.interceptor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),

    // CASE 1 - DOCKER
    // TypeOrmModule.forRootAsync({
    //   useFactory: (configService: ConfigService) => {
    //     const timezone = configService.getOrThrow<string>('TZ');
    //     process.env.TZ = timezone;

    //     return {
    //       type: 'postgres',
    //       host: configService.getOrThrow<string>('DB_HOST'),
    //       port: configService.getOrThrow<number>('DB_PORT'),
    //       username: configService.getOrThrow<string>('DB_USERNAME'),
    //       password: configService.getOrThrow<string>('DB_PASSWORD'),
    //       database: configService.getOrThrow<string>(`DB_DATABASE`),
    //       entities: [join(__dirname, '**', '*.entity{.ts,.js}')],
    //       synchronize:
    //         configService.getOrThrow<string>('NODE_ENV') === 'development',
    //       extra: {
    //         options: `-c timezone=${timezone}`,
    //       },
    //     };
    //   },
    //   inject: [ConfigService],
    // }),

    // CASE 2 - SUPABASE
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const timezone = configService.getOrThrow<string>('TZ');
        process.env.TZ = timezone;
        return {
          type: 'postgres' as const,
          url: configService.getOrThrow<string>('DATABASE_URL'),
          entities: [join(__dirname, '**', '*.entity{.ts,.js}')],
          synchronize:
            configService.getOrThrow<string>('NODE_ENV') === 'development',
          extra: {
            options: `-c timezone=${timezone}`,
            max: 5,
          },
          ssl: {
            rejectUnauthorized: false,
          },
        };
      },
    }),
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'url-shortener',
    }),
    UrlsModule,
    RedirectModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
})
export class AppModule {}
