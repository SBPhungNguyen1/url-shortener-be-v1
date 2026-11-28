import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Res,
} from '@nestjs/common';
import { RedirectService } from './redirect.service.js';
import { SkipTransform } from '../../common/decorators/skip-transform.decorator.js';
import type { Response } from 'express';

@Controller()
export class RedirectController {
  constructor(private readonly redirectService: RedirectService) {}

  @Get(':code')
  @SkipTransform()
  async findOne(@Param('code') code: string, @Res() res: Response) {
    const url = await this.redirectService.findOne(code);
    return res.redirect(302, url);
  }
}
