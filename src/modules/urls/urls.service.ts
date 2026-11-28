import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { CreateUrlDto } from './dto/create-url.dto.js';
import { UpdateUrlDto } from './dto/update-url.dto.js';
import { QueryFailedError, Repository } from 'typeorm';
import { UrlEntity } from './entities/url.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { generateShortCode } from '../../utils/generate-short-code.js';

@Injectable()
export class UrlsService {
  private readonly baseUrl: string;
  private readonly maxRetries = 5;

  constructor(
    @InjectRepository(UrlEntity)
    private readonly urlRepository: Repository<UrlEntity>,

    private readonly configService: ConfigService,
  ) {
    this.baseUrl = this.configService
      .getOrThrow<string>('BASE_URL')
      .replace(/\/+$/, '');
  }

  async create(createUrlDto: CreateUrlDto) {
    const { url, alias } = createUrlDto;

    // 1. use custom alias or gen random code
    const shortCode = alias || generateShortCode();

    // 2. check custom alias avail
    if (alias) {
      const existingUrl = await this.urlRepository.findOne({
        where: { short_code: alias },
      });

      if (existingUrl) {
        throw new ConflictException('Alias already exists');
      }
    }

    // 3. create url entity
    const urlEntity = this.urlRepository.create({
      original_url: url,
      short_code: shortCode,
      expires_at: null,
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
      qr_image: `${this.baseUrl}/api/v1/urls/${savedUrl.short_code}/qr`,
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

  findAll() {
    return `This action returns all urls`;
  }

  findOne(id: number) {
    return `This action returns a #${id} url`;
  }

  update(id: number, updateUrlDto: UpdateUrlDto) {
    return `This action updates a #${id} url`;
  }

  remove(id: number) {
    return `This action removes a #${id} url`;
  }
}
