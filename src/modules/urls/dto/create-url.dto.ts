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
}
