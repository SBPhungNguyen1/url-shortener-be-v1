import { Controller, Get, Post, Body, Param, Res } from '@nestjs/common';
import { UrlsService } from './urls.service.js';
import { CreateUrlDto } from './dto/create-url.dto.js';
import type { Response } from 'express';

@Controller('urls')
export class UrlsController {
  constructor(private readonly urlsService: UrlsService) {}

  @Post()
  create(@Body() createUrlDto: CreateUrlDto) {
    return this.urlsService.create(createUrlDto);
  }

  @Get(':code')
  findOne(@Param('code') code: string) {
    return this.urlsService.findOne(code);
  }

  @Get(':code/qr')
  async findOneQr(@Param('code') code: string, @Res() res: Response) {
    const qrBuffer = await this.urlsService.findOneQr(code);

    res.set({
      'Content-Type': 'image/png',
      'Content-Disposition': `inline; filename="${code}.png"`,
    });

    return res.send(qrBuffer);
  }
}
