import { Module } from '@nestjs/common';
import { UrlsService } from './urls.service.js';
import { UrlsController } from './urls.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UrlEntity } from './entities/url.entity.js';
import { UrlsCron } from './urls.cron.js';
import { TurnstileService } from './turnstile.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([UrlEntity])],
  controllers: [UrlsController],
  providers: [UrlsService, UrlsCron, TurnstileService],
})
export class UrlsModule {}
