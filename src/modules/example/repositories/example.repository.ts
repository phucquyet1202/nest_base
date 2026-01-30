import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindManyOptions } from 'typeorm';
import { BaseRepository } from '../../../database/repositories/base.repository';
import { ExampleEntity } from '../entities/example.entity';

@Injectable()
export class ExampleRepository extends BaseRepository<ExampleEntity> {
  constructor(
    @InjectRepository(ExampleEntity)
    repository: Repository<ExampleEntity>,
  ) {
    super(repository);
  }

  async findByName(name: string): Promise<ExampleEntity | null> {
    return this.repository.findOne({
      where: { name },
    });
  }

  async findActive(options?: FindManyOptions<ExampleEntity>): Promise<ExampleEntity[]> {
    return this.repository.find({
      ...options,
      where: { ...options?.where, isActive: true },
    });
  }
}

