import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { ExampleRepository } from '../repositories/example.repository';
import { CreateExampleDto } from '../dto/create-example.dto';
import { UpdateExampleDto } from '../dto/update-example.dto';
import { QueryExampleDto } from '../dto/query-example.dto';
import { PaginationResponseDto } from '../../../common/dto/pagination.dto';
import { ExampleEntity } from '../entities/example.entity';

@Injectable()
export class ExampleService {
  constructor(private readonly exampleRepository: ExampleRepository) {}

  async create(createDto: CreateExampleDto): Promise<ExampleEntity> {
    const existing = await this.exampleRepository.findByName(createDto.name);
    if (existing) {
      throw new ConflictException('Example with this name already exists');
    }

    return this.exampleRepository.create(createDto);
  }

  async findAll(queryDto: QueryExampleDto): Promise<PaginationResponseDto<ExampleEntity>> {
    const { page = 1, limit = 10, name, isActive } = queryDto;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (name) {
      where.name = name;
    }
    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    const [data, total] = await Promise.all([
      this.exampleRepository.findAll({
        where,
        skip,
        take: limit,
      }),
      this.exampleRepository.count({ where }),
    ]);

    return new PaginationResponseDto(data, total, page, limit);
  }

  async findOne(id: string): Promise<ExampleEntity> {
    const entity = await this.exampleRepository.findById(id);
    if (!entity) {
      throw new NotFoundException(`Example with ID ${id} not found`);
    }
    return entity;
  }

  async update(id: string, updateDto: UpdateExampleDto): Promise<ExampleEntity> {
    await this.findOne(id);

    if (updateDto.name) {
      const existing = await this.exampleRepository.findByName(updateDto.name);
      if (existing && existing.id !== id) {
        throw new ConflictException('Example with this name already exists');
      }
    }

    const updated = await this.exampleRepository.update(id, updateDto);
    if (!updated) {
      throw new NotFoundException(`Example with ID ${id} not found after update`);
    }
    return updated;
  }

  async remove(id: string): Promise<boolean> {
    await this.findOne(id);
    return this.exampleRepository.delete(id);
  }
}

