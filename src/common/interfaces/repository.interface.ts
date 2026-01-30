import { FindManyOptions, FindOneOptions } from 'typeorm';

export interface IRepository<T> {
  findAll(options?: FindManyOptions<T>): Promise<T[]>;
  findOne(options: FindOneOptions<T>): Promise<T | null>;
  findById(id: string | number): Promise<T | null>;
  create(entity: Partial<T>): Promise<T>;
  update(id: string | number, entity: Partial<T>): Promise<T>;
  delete(id: string | number): Promise<boolean>;
  count(options?: FindManyOptions<T>): Promise<number>;
  exists(where: any): Promise<boolean>;
}

