# Cấu Trúc Project NestJS Base

Tài liệu này giải thích chi tiết cấu trúc project và chức năng của từng file trong NestJS Base project.

## 📁 Tổng Quan Cấu Trúc

```
base_nest/
├── src/                          # Source code chính
│   ├── main.ts                   # Entry point của ứng dụng
│   ├── app.module.ts             # Root module
│   ├── app.controller.ts         # Root controller
│   ├── app.service.ts            # Root service
│   ├── config/                   # Cấu hình ứng dụng
│   ├── common/                   # Shared code (DTOs, filters, interceptors, etc.)
│   ├── database/                 # Database module và repositories
│   ├── redis/                    # Redis cache module
│   ├── socket/                   # WebSocket/Socket.io module
│   └── modules/                  # Business modules
├── test/                         # E2E tests
├── dist/                         # Compiled JavaScript (generated)
├── package.json                  # Dependencies và scripts
├── tsconfig.json                 # TypeScript configuration
└── .env                          # Environment variables
```

---

## 📄 File Gốc

### `src/main.ts`
**Chức năng:** Entry point của ứng dụng NestJS
- Khởi tạo NestJS application từ `AppModule`
- Gọi các hàm bootstrap từ `AppBootstrap` để setup validation, CORS, và start server
- Tách biệt logic bootstrap ra file riêng để code gọn gàng hơn

### `src/app.module.ts`
**Chức năng:** Root module - module chính của ứng dụng
- Import và cấu hình `ConfigModule` để load environment variables
- Import các modules: `DatabaseModule`, `RedisModule`, `SocketModule`, `ExampleModule`
- Đăng ký global providers:
  - `HttpExceptionFilter`: Xử lý tất cả exceptions
  - `TransformInterceptor`: Transform response format
  - `ValidationPipe`: Validate request data

### `src/app.controller.ts` & `src/app.service.ts`
**Chức năng:** Root controller và service
- Controller xử lý các route cơ bản như `/` và `/health`
- Service cung cấp business logic cho root endpoints

---

## ⚙️ Config (`src/config/`)

### `app.config.ts`
**Chức năng:** Cấu hình ứng dụng chính
- Load các biến môi trường: `NODE_ENV`, `PORT`, `APP_NAME`
- Cấu hình CORS origin cho HTTP và Socket.io
- Export config dưới dạng namespace `app.*`

### `database.config.ts`
**Chức năng:** Cấu hình kết nối database động
- Hỗ trợ nhiều loại database: PostgreSQL, MySQL, MariaDB, MSSQL, MongoDB
- Tự động detect database type từ `DB_TYPE` environment variable
- Mỗi database type có hàm build config riêng:
  - `buildPostgresConfig()`: PostgreSQL config
  - `buildMySQLConfig()`: MySQL config
  - `buildMariaDBConfig()`: MariaDB config
  - `buildMSSQLConfig()`: MSSQL config
  - `buildMongoDBConfig()`: MongoDB config
- Cấu hình retry mechanism, SSL, logging, synchronize
- Export config dưới dạng namespace `database.*`

### `redis.config.ts`
**Chức năng:** Cấu hình Redis cache
- Load Redis connection info: `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`
- Cấu hình TTL (Time To Live) mặc định
- Export config dưới dạng namespace `redis.*`

### `app.bootstrap.ts`
**Chức năng:** Tách biệt logic bootstrap khỏi `main.ts`
- `setupValidation()`: Cấu hình global validation pipe với whitelist, transform
- `setupCors()`: Cấu hình CORS cho HTTP requests
- `startServer()`: Start server và log thông tin khởi động

---

## 🗄️ Database (`src/database/`)

### `database.module.ts`
**Chức năng:** Module quản lý kết nối database
- Sử dụng `TypeOrmModule.forRootAsync()` để load config động
- Log thông tin kết nối database (type, host, port, database, username)
- Hiển thị warnings và hướng dẫn khi có lỗi kết nối
- Auto-load entities từ pattern `**/*.entity{.ts,.js}`

### `repositories/base.repository.ts`
**Chức năng:** Base repository class - Repository pattern implementation
- Abstract class generic cho tất cả repositories
- Cung cấp các method CRUD cơ bản:
  - `findAll()`: Lấy tất cả records với options
  - `findOne()`: Tìm một record với options
  - `findById()`: Tìm theo ID
  - `create()`: Tạo mới entity
  - `update()`: Cập nhật entity theo ID
  - `delete()`: Xóa entity theo ID
  - `count()`: Đếm số records
  - `exists()`: Kiểm tra tồn tại
- Tuân thủ SOLID principles, đặc biệt là Dependency Inversion

---

## 🔴 Redis (`src/redis/`)

### `redis.module.ts`
**Chức năng:** Module cấu hình Redis cache
- Sử dụng `CacheModule.registerAsync()` với `cache-manager-redis-store`
- Load config từ `redis.config.ts`
- Cung cấp `CACHE_MANAGER` token để inject vào services

### `redis.service.ts`
**Chức năng:** Service tương tác với Redis
- `get<T>()`: Lấy value từ cache theo key
- `set()`: Set value vào cache với optional TTL
- `del()`: Xóa key khỏi cache
- `reset()`: Xóa toàn bộ cache
- `keys()`: Lấy danh sách keys theo pattern

---

## 🔌 Socket (`src/socket/`)

### `socket.module.ts`
**Chức năng:** Module đăng ký Socket.io gateway và service

### `socket.gateway.ts`
**Chức năng:** WebSocket gateway - xử lý Socket.io connections
- Cấu hình CORS cho WebSocket từ `SOCKET_CORS_ORIGIN`
- `handleConnection()`: Xử lý khi client connect
- `handleDisconnect()`: Xử lý khi client disconnect
- `handleMessage()`: Xử lý message từ client (subscribe to 'message' event)
- `emitToRoom()`: Emit event đến một room cụ thể
- `emitToAll()`: Emit event đến tất cả clients

### `socket.service.ts`
**Chức năng:** Service xử lý logic Socket.io
- Chứa business logic cho socket operations
- Có thể mở rộng để handle rooms, authentication, etc.

---

## 🔧 Common (`src/common/`)

### DTOs (`dto/`)

#### `response.dto.ts`
**Chức năng:** Định nghĩa cấu trúc response chuẩn
- `ResponseDto.success()`: Tạo success response
- `ResponseDto.error()`: Tạo error response
- Đảm bảo format response nhất quán trong toàn bộ ứng dụng

#### `pagination.dto.ts`
**Chức năng:** DTOs cho pagination
- `PaginationDto`: Query parameters cho pagination (page, limit)
- `PaginationResponseDto`: Response format cho paginated data
- Bao gồm: total, page, limit, totalPages

### Entities (`entities/`)

#### `base.entity.ts`
**Chức năng:** Base entity class
- Định nghĩa các field chung: `id`, `createdAt`, `updatedAt`
- Tất cả entities nên extend từ class này

### Filters (`filters/`)

#### `http-exception.filter.ts`
**Chức năng:** Global exception filter
- Catch tất cả exceptions trong ứng dụng
- Format error response theo chuẩn:
  - `success: false`
  - `statusCode`: HTTP status code
  - `message`: Error message
  - `path`: Request path
  - `timestamp`: Thời gian xảy ra lỗi
- Logging:
  - Error level cho 5xx errors (kèm stack trace)
  - Warn level cho 4xx errors
- Log request details: method, URL, status, message

### Interceptors (`interceptors/`)

#### `transform.interceptor.ts`
**Chức năng:** Global response interceptor
- Transform tất cả successful responses thành format chuẩn:
  - `success: true`
  - `message`: Từ decorator hoặc mặc định "Success"
  - `data`: Response data
  - `timestamp`: Thời gian response
- Sử dụng `@ResponseMessage()` decorator để custom message
- Bỏ qua nếu response đã có format chuẩn

### Pipes (`pipes/`)

#### `validation.pipe.ts`
**Chức năng:** Global validation pipe
- Validate request body/query/params sử dụng `class-validator`
- Transform plain objects thành class instances với `class-transformer`
- Throw `BadRequestException` nếu validation fails
- Chỉ validate các class types, bỏ qua primitive types

### Helpers (`helpers/`)

#### `response.helper.ts`
**Chức năng:** Helper functions cho response
- `success()`: Tạo success response với custom status code
- `error()`: Tạo error response
- `created()`: Tạo 201 Created response
- `noContent()`: Tạo 204 No Content response
- `pagination()`: Tạo paginated response với metadata

### Decorators (`decorators/`)

#### `response.decorator.ts`
**Chức năng:** Custom decorator cho response message
- `@ResponseMessage(message)`: Đặt custom message cho response
- Sử dụng với `TransformInterceptor` để override default message

### Interfaces (`interfaces/`)

#### `repository.interface.ts`
**Chức năng:** Generic repository interface
- Định nghĩa contract cho repositories
- Đảm bảo consistency giữa các repository implementations

### Constants (`constants/`)

#### `app.constants.ts`
**Chức năng:** Application-wide constants
- Chứa các constants được sử dụng trong toàn bộ ứng dụng

### Utils (`utils/`)

#### `database-helper.ts`
**Chức năng:** Database utility functions
- Các helper functions hỗ trợ thao tác với database

---

## 📦 Modules (`src/modules/`)

### Example Module (`example/`)

Module mẫu minh họa cấu trúc và pattern của project.

#### `example.module.ts`
**Chức năng:** Module đăng ký Example feature
- Import `TypeOrmModule.forFeature([ExampleEntity])`
- Đăng ký controller, service, repository
- Export service và repository để sử dụng ở modules khác

#### `entities/example.entity.ts`
**Chức năng:** Example entity
- Extend từ `BaseEntity`
- Định nghĩa các fields của Example entity

#### `dto/`
- `create-example.dto.ts`: DTO cho create operation
- `update-example.dto.ts`: DTO cho update operation (sử dụng `PartialType`)
- `query-example.dto.ts`: DTO cho query/pagination

#### `repositories/example.repository.ts`
**Chức năng:** Example repository
- Extend từ `BaseRepository<ExampleEntity>`
- Có thể thêm custom methods nếu cần

#### `services/example.service.ts`
**Chức năng:** Example service - Business logic layer
- Inject `ExampleRepository`
- Implement business logic cho Example feature
- Tuân thủ Single Responsibility Principle

#### `controllers/example.controller.ts`
**Chức năng:** Example controller - API endpoints
- Định nghĩa routes: POST, GET, GET/:id, PATCH/:id, DELETE/:id
- Sử dụng DTOs cho validation
- Sử dụng `ResponseHelper` để format response
- Sử dụng `@ResponseMessage()` decorator

---

## 🏗️ Architecture Patterns

### 1. Repository Pattern
- **Base Repository**: `BaseRepository<T>` cung cấp CRUD operations cơ bản
- **Specific Repositories**: Extend từ `BaseRepository` và thêm custom methods
- **Benefits**: Tách biệt data access logic, dễ test, dễ maintain

### 2. Service Layer Pattern
- **Services**: Chứa business logic, không trực tiếp tương tác với database
- **Repositories**: Chỉ chịu trách nhiệm data access
- **Controllers**: Chỉ xử lý HTTP requests/responses

### 3. SOLID Principles
- **Single Responsibility**: Mỗi class chỉ có một lý do để thay đổi
- **Open/Closed**: Open for extension, closed for modification
- **Liskov Substitution**: Base classes có thể thay thế bằng derived classes
- **Interface Segregation**: Interfaces nhỏ, focused
- **Dependency Inversion**: Depend on abstractions, not concretions

### 4. Clean Architecture
- **Layers**: Controllers → Services → Repositories → Database
- **Dependencies**: Outer layers depend on inner layers
- **Separation of Concerns**: Mỗi layer có trách nhiệm riêng

---

## 🔄 Data Flow

```
Client Request
    ↓
Controller (HTTP layer)
    ↓
DTO Validation (ValidationPipe)
    ↓
Service (Business logic)
    ↓
Repository (Data access)
    ↓
Database
    ↓
Response (TransformInterceptor)
    ↓
Client Response
```

---

## 📝 Best Practices

1. **No Comments**: Code tự giải thích, không cần comments
2. **Small Functions**: Mỗi function chỉ làm một việc, càng nhỏ càng tốt
3. **Type Safety**: Sử dụng TypeScript types đầy đủ
4. **Error Handling**: Sử dụng global exception filter
5. **Response Format**: Luôn sử dụng `ResponseHelper` hoặc `TransformInterceptor`
6. **Validation**: Sử dụng DTOs với `class-validator`
7. **Repository Pattern**: Luôn extend từ `BaseRepository`
8. **Module Structure**: Mỗi feature là một module riêng

---

## 🚀 Usage Examples

### Tạo Module Mới

1. Tạo entity: `modules/your-feature/entities/your-feature.entity.ts`
2. Tạo DTOs: `modules/your-feature/dto/`
3. Tạo repository: `modules/your-feature/repositories/your-feature.repository.ts`
4. Tạo service: `modules/your-feature/services/your-feature.service.ts`
5. Tạo controller: `modules/your-feature/controllers/your-feature.controller.ts`
6. Tạo module: `modules/your-feature/your-feature.module.ts`
7. Import vào `app.module.ts`

### Sử dụng ResponseHelper

```typescript
@Get()
async findAll(@Res() res: Response) {
  const data = await this.service.findAll();
  return ResponseHelper.success(res, data, 'Get all items');
}
```

### Sử dụng Repository

```typescript
export class YourRepository extends BaseRepository<YourEntity> {
  constructor(
    @InjectRepository(YourEntity)
    repository: Repository<YourEntity>,
  ) {
    super(repository);
  }
  
  async findCustom(): Promise<YourEntity[]> {
    return this.repository.find({ where: { custom: true } });
  }
}
```

---

## 📚 Dependencies

### Core
- `@nestjs/core`, `@nestjs/common`: NestJS core
- `@nestjs/config`: Environment configuration
- `@nestjs/typeorm`: TypeORM integration
- `@nestjs/cache-manager`: Cache manager
- `@nestjs/websockets`, `@nestjs/platform-socket.io`: WebSocket support

### Database Drivers
- `pg`: PostgreSQL
- `mysql2`: MySQL
- `mariadb`: MariaDB
- `mssql`: MSSQL
- `mongodb`: MongoDB

### Validation & Transformation
- `class-validator`: Validation decorators
- `class-transformer`: Object transformation

### Cache
- `cache-manager`: Cache abstraction
- `cache-manager-redis-store`: Redis store
- `ioredis`: Redis client

### WebSocket
- `socket.io`: WebSocket library

---

## 🔍 Environment Variables

Xem file `.env.example` để biết danh sách đầy đủ các biến môi trường cần thiết.

---

## 📖 Additional Documentation

- `README.md`: Tổng quan project
- `SETUP.md`: Hướng dẫn setup
- `DATABASE_TYPES.md`: Hướng dẫn cấu hình database
- `QUICK_START.md`: Quick start guide
- `DATABASE_SETUP.md`: Hướng dẫn setup database chi tiết

