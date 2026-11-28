import { Module } from '@nestjs/common';
import { RedirectService } from './redirect.service.js';
import { RedirectController } from './redirect.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UrlEntity } from '../urls/entities/url.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([UrlEntity])],
  controllers: [RedirectController],
  providers: [RedirectService],
})
export class RedirectModule {}
