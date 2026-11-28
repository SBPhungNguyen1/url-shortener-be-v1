import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { RedirectService } from './redirect.service.js';

@Controller()
export class RedirectController {
  constructor(private readonly redirectService: RedirectService) {}

  @Get(':code')
  findOne(@Param('code') code: string) {
    return this.redirectService.findOne(code);
  }
}
