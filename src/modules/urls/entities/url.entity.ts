import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity.js';

@Entity('urls')
export class UrlEntity extends BaseEntity {
  @Column({ type: 'text' })
  original_url!: string;

  @Column({ type: 'varchar', unique: true })
  short_code!: string;

  @Column({ type: 'timestamptz', nullable: true })
  expires_at!: Date | null;

  @Column({ type: 'boolean', default: true })
  is_active!: boolean;
}
