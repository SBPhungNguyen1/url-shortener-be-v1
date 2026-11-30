import {
  ConflictException,
  GoneException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateUrlDto } from './dto/create-url.dto.js';
import QRCode from 'qrcode';
import { QueryFailedError, Repository } from 'typeorm';
import { UrlEntity } from './entities/url.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { generateShortCode } from '../../utils/generate-short-code.js';
import { TurnstileService } from './turnstile.service.js';

@Injectable()
export class UrlsService {
  private readonly baseUrl: string;
  private readonly expirationMs: number;
  private readonly maxRetries = 5;

  constructor(
    @InjectRepository(UrlEntity)
    private readonly urlRepository: Repository<UrlEntity>,

    private readonly configService: ConfigService,

    private readonly turnstileService: TurnstileService,
  ) {
    this.baseUrl = this.configService
      .getOrThrow<string>('BASE_URL')
      .replace(/\/+$/, '');

    // config expire
    const expiration = this.configService.getOrThrow<string>('EXPIRED_DAYS');

    const match = expiration.match(/^(\d+)d$/i);

    if (!match || Number(match[1]) <= 0) {
      throw new Error(
        'EXPIRED_DAYS must be a positive number followed by "d", e.g. 60d',
      );
    }

    const days = Number(match[1]);

    this.expirationMs = days * 24 * 60 * 60 * 1000;
  }

  async create(createUrlDto: CreateUrlDto) {
    await this.turnstileService.verify(createUrlDto.turnstileToken);

    const { url, alias } = createUrlDto;

    // 1. use custom alias or gen random code
    const shortCode = alias || generateShortCode();

    // 2. check custom alias avail
    if (alias) {
      const existingUrl = await this.urlRepository.findOne({
        where: {
          short_code: alias,
          is_active: true,
        },
      });

      if (existingUrl) {
        throw new ConflictException('Alias already exists');
      }
    }

    // 3. create url entity
    const urlEntity = this.urlRepository.create({
      original_url: url,
      short_code: shortCode,
      expires_at: new Date(Date.now() + this.expirationMs),
      is_active: true,
    });

    // 4. save with collision handling
    let savedUrl: UrlEntity | null = null;

    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      try {
        savedUrl = await this.urlRepository.save(urlEntity);
        break;
      } catch (error) {
        if (this.isUniqueViolation(error)) {
          if (alias) {
            throw new ConflictException('Alias already exists');
          }

          if (attempt === this.maxRetries - 1) {
            throw new InternalServerErrorException(
              'Unable to generate a unique short code',
            );
          }

          // gen another code + retry
          urlEntity.short_code = generateShortCode();
          continue;
        }

        throw error;
      }
    }

    if (!savedUrl) {
      throw new InternalServerErrorException('Unable to create shortened URL');
    }

    // 5. res
    const shortenUrl = `${this.baseUrl}/${savedUrl.short_code}`;

    return {
      shorten_url: shortenUrl,
      url: savedUrl.original_url,
      qr_image: `${this.baseUrl}/api/urls/${savedUrl.short_code}/qr`,
    };
  }

  private isUniqueViolation(error: unknown): boolean {
    return (
      error instanceof QueryFailedError &&
      (
        error as QueryFailedError & {
          driverError: { code?: string };
        }
      ).driverError?.code === '23505'
    );
  }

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

    return url;
  }

  async findOneQr(code: string) {
    const url = await this.findOne(code);

    if (url.expires_at && url.expires_at <= new Date()) {
      throw new GoneException('Short URL has expired');
    }

    const shortUrl = `${this.baseUrl}/${url.short_code}`;

    return QRCode.toBuffer(shortUrl, {
      type: 'png',
      width: 300,
      margin: 2,
      errorCorrectionLevel: 'H',
    });
  }
}
