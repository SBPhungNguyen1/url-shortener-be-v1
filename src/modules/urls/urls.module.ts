import { Module } from '@nestjs/common';
import { UrlsService } from './urls.service.js';
import { UrlsController } from './urls.controller.js';

@Module({
  controllers: [UrlsController],
  providers: [UrlsService],
})
export class UrlsModule {}
