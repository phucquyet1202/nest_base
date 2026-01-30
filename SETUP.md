# Hướng dẫn Setup

## Bước 1: Cài đặt Dependencies

```bash
pnpm install
```

## Bước 2: Cấu hình Environment

Tạo file `.env` từ `.env.example`:

```bash
cp .env.example .env
```

Cập nhật các giá trị trong `.env`:

```env
NODE_ENV=development
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=nest_base
DB_SYNCHRONIZE=false
DB_LOGGING=true

REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_TTL=3600
```

## Bước 3: Setup Database

Đảm bảo PostgreSQL đang chạy và tạo database:

```sql
CREATE DATABASE nest_base;
```

## Bước 4: Setup Redis

Đảm bảo Redis đang chạy trên port 6379.

## Bước 5: Chạy Application

```bash
pnpm run start:dev
```

Application sẽ chạy tại: http://localhost:3000

## Kiểm tra

- Health check: `GET http://localhost:3000/health`
- API root: `GET http://localhost:3000`

## Tạo Module Mới

1. Tạo thư mục trong `src/modules/your-module/`
2. Tạo các file:
   - `entities/your-entity.entity.ts`
   - `dto/create-your-entity.dto.ts`
   - `dto/update-your-entity.dto.ts`
   - `dto/query-your-entity.dto.ts`
   - `repositories/your-entity.repository.ts`
   - `services/your-entity.service.ts`
   - `controllers/your-entity.controller.ts`
   - `your-module.module.ts`
3. Import module vào `app.module.ts`

## Lưu ý

- Tất cả repositories phải extends `BaseRepository<T>`
- Services sử dụng repositories để truy cập database
- Controllers chỉ xử lý HTTP requests/responses
- Business logic nằm trong Services
- Validation được xử lý tự động bởi ValidationPipe

