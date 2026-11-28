import { PartialType } from '@nestjs/swagger';
import { CreateUrlDto } from './create-url.dto.js';

export class UpdateUrlDto extends PartialType(CreateUrlDto) {}
