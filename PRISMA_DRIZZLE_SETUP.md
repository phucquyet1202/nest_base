# Hướng Dẫn Setup Prisma và Drizzle ORM

Tài liệu này giải thích cách setup Prisma hoặc Drizzle ORM thay thế TypeORM trong NestJS project.

---

## 📊 So Sánh TypeORM, Prisma, và Drizzle

### TypeORM (Hiện tại)
- **Ưu điểm**: 
  - Decorator-based, dễ học
  - Active Record pattern
  - Hỗ trợ nhiều database
  - Migration tích hợp
- **Nhược điểm**: 
  - Performance không tối ưu
  - Type safety không mạnh
  - Query builder phức tạp

### Prisma
- **Ưu điểm**: 
  - Type safety cực mạnh (auto-generated types)
  - Migration tool mạnh mẽ
  - Prisma Studio (GUI)
  - Query performance tốt
  - Developer experience tốt
- **Nhược điểm**: 
  - Cần generate schema trước
  - Không hỗ trợ MongoDB (chỉ SQL databases)
  - Learning curve cho Prisma schema

### Drizzle ORM
- **Ưu điểm**: 
  - Type-safe, lightweight
  - SQL-like syntax
  - Không cần code generation
  - Performance tốt
  - Hỗ trợ nhiều database
- **Nhược điểm**: 
  - Cộng đồng nhỏ hơn
  - Documentation ít hơn
  - Migration tool đơn giản hơn

---

## 🔧 Setup Prisma

### 1. Cài Đặt Dependencies

```bash
pnpm add @prisma/client
pnpm add -D prisma
```

### 2. Khởi Tạo Prisma

```bash
npx prisma init
```

Lệnh này tạo:
- `prisma/schema.prisma`: Schema definition
- `.env`: Thêm `DATABASE_URL`

### 3. Cấu Trúc Prisma Schema

**`prisma/schema.prisma`**
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql" // hoặc mysql, sqlite, mongodb
  url      = env("DATABASE_URL")
}

model Example {
  id        String   @id @default(uuid())
  name      String
  email     String?  @unique
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("examples")
}
```

### 4. Tạo Prisma Module

**`src/database/prisma.module.ts`**
```typescript
import { Module, Global, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Global()
@Module({
  providers: [
    {
      provide: PrismaClient,
      useFactory: () => {
        return new PrismaClient({
          log: process.env.DB_LOGGING === 'true' ? ['query', 'info', 'warn', 'error'] : [],
        });
      },
    },
  ],
  exports: [PrismaClient],
})
export class PrismaModule implements OnModuleInit {
  constructor(private prisma: PrismaClient) {}

  async onModuleInit() {
    await this.prisma.$connect();
  }

  async onModuleDestroy() {
    await this.prisma.$disconnect();
  }
}
```

### 5. Tạo Prisma Service

**`src/database/prisma.service.ts`**
```typescript
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    super({
      log: process.env.DB_LOGGING === 'true' ? ['query', 'info', 'warn', 'error'] : [],
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

### 6. Base Repository với Prisma

**`src/database/repositories/base.repository.ts`**
```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export abstract class BaseRepository<T> {
  protected constructor(protected readonly prisma: PrismaService) {}

  abstract get model(): any;

  async findAll(args?: any): Promise<T[]> {
    return this.model.findMany(args);
  }

  async findOne(args: any): Promise<T | null> {
    return this.model.findFirst(args);
  }

  async findById(id: string | number): Promise<T | null> {
    return this.model.findUnique({
      where: { id },
    });
  }

  async create(data: any): Promise<T> {
    return this.model.create({ data });
  }

  async update(id: string | number, data: any): Promise<T> {
    return this.model.update({
      where: { id },
      data,
    });
  }

  async delete(id: string | number): Promise<T> {
    return this.model.delete({
      where: { id },
    });
  }

  async count(args?: any): Promise<number> {
    return this.model.count(args);
  }

  async exists(where: any): Promise<boolean> {
    const count = await this.model.count({ where });
    return count > 0;
  }
}
```

### 7. Example Repository với Prisma

**`src/modules/example/repositories/example.repository.ts`**
```typescript
import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../../database/repositories/base.repository';
import { PrismaService } from '../../../database/prisma.service';
import { Example, Prisma } from '@prisma/client';

@Injectable()
export class ExampleRepository extends BaseRepository<Example> {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  get model() {
    return this.prisma.example;
  }

  async findByEmail(email: string): Promise<Example | null> {
    return this.model.findUnique({
      where: { email },
    });
  }
}
```

### 8. Cập Nhật Database Module

**`src/database/database.module.ts`**
```typescript
import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma.module';

@Module({
  imports: [PrismaModule],
  exports: [PrismaModule],
})
export class DatabaseModule {}
```

### 9. Cập Nhật App Module

**`src/app.module.ts`**
```typescript
import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
// Xóa TypeOrmModule imports

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [redisConfig, appConfig], // Xóa databaseConfig
    }),
    DatabaseModule, // Giữ nguyên
    // ... other modules
  ],
})
export class AppModule {}
```

### 10. Migration với Prisma

```bash
# Tạo migration
npx prisma migrate dev --name init

# Apply migration
npx prisma migrate deploy

# Generate Prisma Client
npx prisma generate

# Mở Prisma Studio (GUI)
npx prisma studio
```

### 11. Environment Variables

**.env**
```env
DATABASE_URL="postgresql://user:password@localhost:5432/nest_base?schema=public"
DB_LOGGING=true
```

---

## ❄️ Setup Drizzle ORM

### 1. Cài Đặt Dependencies

```bash
pnpm add drizzle-orm
pnpm add -D drizzle-kit
pnpm add pg # hoặc mysql2, better-sqlite3, etc.
```

### 2. Tạo Drizzle Schema

**`src/database/schema.ts`**
```typescript
import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';

export const examples = pgTable('examples', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type Example = typeof examples.$inferSelect;
export type NewExample = typeof examples.$inferInsert;
```

### 3. Tạo Drizzle Config

**`src/config/drizzle.config.ts`**
```typescript
import { registerAs } from '@nestjs/config';
import { Config } from 'drizzle-kit';

const getDatabaseUrl = (): string => {
  const dbType = process.env.DB_TYPE || 'postgres';
  const host = process.env.DB_HOST || 'localhost';
  const port = process.env.DB_PORT || '5432';
  const username = process.env.DB_USERNAME || 'postgres';
  const password = process.env.DB_PASSWORD || 'postgres';
  const database = process.env.DB_DATABASE || 'nest_base';

  if (dbType === 'postgres') {
    return `postgresql://${username}:${password}@${host}:${port}/${database}`;
  }
  if (dbType === 'mysql') {
    return `mysql://${username}:${password}@${host}:${port}/${database}`;
  }
  return `postgresql://${username}:${password}@${host}:${port}/${database}`;
};

export default registerAs('drizzle', () => ({
  connectionString: getDatabaseUrl(),
}));
```

### 4. Tạo Drizzle Module

**`src/database/drizzle.module.ts`**
```typescript
import { Module, Global, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

@Global()
@Module({
  providers: [
    {
      provide: 'DRIZZLE_DB',
      useFactory: (configService: ConfigService) => {
        const connectionString = configService.get<string>('drizzle.connectionString');
        const pool = new Pool({
          connectionString,
        });
        return drizzle(pool, { schema });
      },
      inject: [ConfigService],
    },
  ],
  exports: ['DRIZZLE_DB'],
})
export class DrizzleModule implements OnModuleInit, OnModuleDestroy {
  constructor(@Inject('DRIZZLE_DB') private db: any) {}

  async onModuleInit() {
    // Connection được quản lý bởi Pool
  }

  async onModuleDestroy() {
    // Pool tự động cleanup
  }
}
```

### 5. Tạo Drizzle Service

**`src/database/drizzle.service.ts`**
```typescript
import { Injectable, Inject } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from './schema';

@Injectable()
export class DrizzleService {
  constructor(
    @Inject('DRIZZLE_DB')
    private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  getDb(): NodePgDatabase<typeof schema> {
    return this.db;
  }
}
```

### 6. Base Repository với Drizzle

**`src/database/repositories/base.repository.ts`**
```typescript
import { Injectable, Inject } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { eq, and, or, sql } from 'drizzle-orm';
import * as schema from '../schema';

@Injectable()
export abstract class BaseRepository<T extends typeof schema.examples> {
  protected constructor(
    @Inject('DRIZZLE_DB')
    protected readonly db: NodePgDatabase<typeof schema>,
    protected readonly table: T,
  ) {}

  async findAll(limit?: number, offset?: number): Promise<T['$inferSelect'][]> {
    let query = this.db.select().from(this.table);
    if (limit) query = query.limit(limit);
    if (offset) query = query.offset(offset);
    return query;
  }

  async findOne(where: any): Promise<T['$inferSelect'] | null> {
    const result = await this.db.select().from(this.table).where(where).limit(1);
    return result[0] || null;
  }

  async findById(id: string | number): Promise<T['$inferSelect'] | null> {
    return this.findOne(eq(this.table.id, id as string));
  }

  async create(data: T['$inferInsert']): Promise<T['$inferSelect']> {
    const result = await this.db.insert(this.table).values(data).returning();
    return result[0];
  }

  async update(id: string | number, data: Partial<T['$inferInsert']>): Promise<T['$inferSelect'] | null> {
    const result = await this.db
      .update(this.table)
      .set(data)
      .where(eq(this.table.id, id as string))
      .returning();
    return result[0] || null;
  }

  async delete(id: string | number): Promise<boolean> {
    const result = await this.db
      .delete(this.table)
      .where(eq(this.table.id, id as string))
      .returning();
    return result.length > 0;
  }

  async count(where?: any): Promise<number> {
    const result = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(this.table)
      .where(where);
    return result[0]?.count || 0;
  }

  async exists(where: any): Promise<boolean> {
    const count = await this.count(where);
    return count > 0;
  }
}
```

### 7. Example Repository với Drizzle

**`src/modules/example/repositories/example.repository.ts`**
```typescript
import { Injectable, Inject } from '@nestjs/common';
import { BaseRepository } from '../../../database/repositories/base.repository';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { eq } from 'drizzle-orm';
import * as schema from '../../../database/schema';

@Injectable()
export class ExampleRepository extends BaseRepository<typeof schema.examples> {
  constructor(@Inject('DRIZZLE_DB') db: NodePgDatabase<typeof schema>) {
    super(db, schema.examples);
  }

  async findByEmail(email: string) {
    return this.findOne(eq(schema.examples.email, email));
  }
}
```

### 8. Drizzle Config File

**`drizzle.config.ts`** (root)
```typescript
import type { Config } from 'drizzle-kit';

export default {
  schema: './src/database/schema.ts',
  out: './drizzle',
  driver: 'pg',
  dbCredentials: {
    connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/nest_base',
  },
} satisfies Config;
```

### 9. Migration với Drizzle

```bash
# Generate migration
npx drizzle-kit generate

# Apply migration
npx drizzle-kit migrate

# Push schema (dev only)
npx drizzle-kit push
```

### 10. Cập Nhật Database Module

**`src/database/database.module.ts`**
```typescript
import { Module } from '@nestjs/common';
import { DrizzleModule } from './drizzle.module';

@Module({
  imports: [DrizzleModule],
  exports: [DrizzleModule],
})
export class DatabaseModule {}
```

---

## 🔄 Migration từ TypeORM

### Từ TypeORM sang Prisma

1. **Xóa TypeORM dependencies**
   ```bash
   pnpm remove @nestjs/typeorm typeorm
   ```

2. **Cài Prisma**
   ```bash
   pnpm add @prisma/client
   pnpm add -D prisma
   ```

3. **Convert Entities sang Prisma Schema**
   - TypeORM `@Entity()` → Prisma `model`
   - TypeORM `@Column()` → Prisma fields
   - TypeORM `@PrimaryGeneratedColumn()` → Prisma `@id @default(uuid())`

4. **Update Repositories**
   - Thay `Repository<T>` bằng `PrismaClient`
   - Update query methods

5. **Update Services**
   - Inject `PrismaService` thay vì `Repository`

### Từ TypeORM sang Drizzle

1. **Xóa TypeORM dependencies**
   ```bash
   pnpm remove @nestjs/typeorm typeorm
   ```

2. **Cài Drizzle**
   ```bash
   pnpm add drizzle-orm
   pnpm add -D drizzle-kit
   ```

3. **Convert Entities sang Drizzle Schema**
   - TypeORM decorators → Drizzle schema functions
   - `@Entity()` → `pgTable()`
   - `@Column()` → schema column functions

4. **Update Repositories**
   - Thay TypeORM query builder bằng Drizzle query API
   - Sử dụng `eq()`, `and()`, `or()` thay vì TypeORM `FindOptions`

5. **Update Services**
   - Inject `DrizzleService` hoặc `DRIZZLE_DB` token

---

## 📝 So Sánh Code Examples

### TypeORM (Hiện tại)
```typescript
// Entity
@Entity('examples')
export class ExampleEntity extends BaseEntity {
  @Column()
  name: string;
}

// Repository
async findAll(): Promise<ExampleEntity[]> {
  return this.repository.find();
}
```

### Prisma
```typescript
// Schema
model Example {
  id   String @id @default(uuid())
  name String
}

// Repository
async findAll(): Promise<Example[]> {
  return this.prisma.example.findMany();
}
```

### Drizzle
```typescript
// Schema
export const examples = pgTable('examples', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
});

// Repository
async findAll(): Promise<Example[]> {
  return this.db.select().from(this.table);
}
```

---

## 🎯 Khi Nào Dùng Cái Nào?

### Dùng Prisma khi:
- Cần type safety mạnh nhất
- Muốn migration tool tốt
- Làm việc với SQL databases
- Cần Prisma Studio (GUI)
- Team mới, cần tool dễ học

### Dùng Drizzle khi:
- Cần performance tốt
- Muốn SQL-like syntax
- Không muốn code generation
- Cần lightweight ORM
- Muốn control SQL queries

### Giữ TypeORM khi:
- Đã có codebase lớn với TypeORM
- Cần hỗ trợ MongoDB
- Team đã quen với TypeORM
- Cần Active Record pattern

---

## ⚠️ Lưu Ý

1. **Prisma**:
   - Cần chạy `npx prisma generate` sau mỗi lần thay đổi schema
   - Migration files được generate tự động
   - Không hỗ trợ MongoDB (chỉ SQL)

2. **Drizzle**:
   - Migration files cần viết thủ công hoặc dùng drizzle-kit
   - Cần hiểu SQL để viết queries phức tạp
   - Type inference tốt nhưng không mạnh bằng Prisma

3. **TypeORM**:
   - Đã setup sẵn trong project
   - Hỗ trợ nhiều database nhất
   - Performance không tối ưu bằng Prisma/Drizzle

---

## 📚 Tài Liệu Tham Khảo

- **Prisma**: https://www.prisma.io/docs
- **Drizzle**: https://orm.drizzle.team/docs/overview
- **TypeORM**: https://typeorm.io/

