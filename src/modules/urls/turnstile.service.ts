import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class TurnstileService {
  constructor(private readonly configService: ConfigService) {}

  async verify(token: string): Promise<void> {
    const secretKey = this.configService.getOrThrow<string>(
      'CLOUDFLARE_TURNSTILE_SECRET_KEY',
    );

    const body = new URLSearchParams({
      secret: secretKey,
      response: token,
    });

    const response = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body,
      },
    );

    if (!response.ok) {
      throw new InternalServerErrorException(
        'Unable to verify Turnstile token',
      );
    }

    const result: { success: boolean } = await response.json();

    if (!result.success) {
      throw new ForbiddenException('Turnstile verification failed');
    }
  }
}
