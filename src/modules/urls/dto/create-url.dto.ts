import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class CreateUrlDto {
  @IsString()
  @ApiProperty({ example: '' })
  url!: string;

  @IsString()
  @MinLength(5)
  @ApiPropertyOptional({ example: '' })
  alias?: string;

  @IsString()
  @ApiProperty({
    example: '1x00000000000000000000AA',
    description: 'Cloudflare Turnstile verification token',
  })
  turnstileToken!: string;
}
