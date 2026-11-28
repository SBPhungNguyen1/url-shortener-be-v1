import { GoneException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UrlEntity } from '../urls/entities/url.entity.js';
import { Repository } from 'typeorm';

@Injectable()
export class RedirectService {
  constructor(
    @InjectRepository(UrlEntity)
    private readonly urlRepository: Repository<UrlEntity>,
  ) {}
  async findOne(code: string) {
    const url = await this.urlRepository.findOne({
      where: {
        short_code: code,
        is_active: true,
      },
    });

    if (!url) {
      throw new NotFoundException('Short URL not found');
    }

    if (url.expires_at && url.expires_at <= new Date()) {
      throw new GoneException('Short URL has expired');
    }

    return url.original_url;
  }
}
