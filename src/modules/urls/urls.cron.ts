import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { CronJob } from 'cron';
import { SchedulerRegistry } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual } from 'typeorm';
import { UrlEntity } from './entities/url.entity.js';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UrlsCron implements OnModuleInit {
  private readonly logger = new Logger(UrlsCron.name);

  constructor(
    @InjectRepository(UrlEntity)
    private readonly urlRepository: Repository<UrlEntity>,
    private readonly configService: ConfigService,
    private readonly schedulerRegistry: SchedulerRegistry,
  ) {}

  onModuleInit() {
    const enabled = this.configService.get<string>('ENABLE_CRON') === 'true';

    if (!enabled) {
      this.logger.log('URL expiration Cron is disabled');
      return;
    }

    const expression =
      this.configService.get<string>('CRON_EXPRESSION') ?? '0 0 * * *';

    const timezone = this.configService.get<string>('TZ') ?? 'Asia/Ho_Chi_Minh';

    const job = CronJob.from({
      cronTime: expression,
      timeZone: timezone,
      onTick: () => this.deactivateExpiredUrls(),
      start: false,
    });

    this.schedulerRegistry.addCronJob('deactivate-expired-urls', job);
    job.start();

    this.logger.log(
      `URL expiration Cron scheduled: ${expression} (${timezone})`,
    );
  }

  async deactivateExpiredUrls() {
    try {
      const result = await this.urlRepository.update(
        {
          is_active: true,
          expires_at: LessThanOrEqual(new Date()),
        },
        {
          is_active: false,
        },
      );

      this.logger.log(`Deactivated ${result.affected ?? 0} expired URLs`);
    } catch (error) {
      this.logger.error('Failed to deactivate expired URLs', error);
    }
  }
}
