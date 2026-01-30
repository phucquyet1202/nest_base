# Database Types Configuration

Project này hỗ trợ nhiều loại database. Chỉ cần thay đổi `DB_TYPE` trong file `.env`.

## Các loại database được hỗ trợ

### 1. PostgreSQL (Mặc định)

```env
DB_TYPE=postgres
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=nest_base
DB_SSL=false
```

**Dependencies**: `pg` (đã có sẵn)

### 2. MySQL

```env
DB_TYPE=mysql
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_DATABASE=nest_base
DB_TIMEZONE=+00:00
```

**Dependencies**: `mysql2`

### 3. MariaDB

```env
DB_TYPE=mariadb
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_DATABASE=nest_base
DB_TIMEZONE=+00:00
```

**Dependencies**: `mariadb`

### 4. SQL Server (MSSQL)

```env
DB_TYPE=mssql
DB_HOST=localhost
DB_PORT=1433
DB_USERNAME=sa
DB_PASSWORD=your_password
DB_DATABASE=nest_base
DB_ENCRYPT=false
DB_TRUST_CERT=true
```

**Dependencies**: `mssql`

### 5. MongoDB

```env
DB_TYPE=mongodb
DB_HOST=localhost
DB_PORT=27017
DB_USERNAME=admin
DB_PASSWORD=your_password
DB_DATABASE=nest_base
```

**Dependencies**: `mongodb`

**Lưu ý**: MongoDB sử dụng connection URL format

## Cài đặt Dependencies

Tùy vào database bạn chọn, cài đặt driver tương ứng:

```bash
# MySQL
pnpm add mysql2

# MariaDB
pnpm add mariadb

# SQL Server
pnpm add mssql

# MongoDB
pnpm add mongodb
```

## Cấu hình chung

Tất cả database types đều hỗ trợ các cấu hình sau:

```env
DB_SYNCHRONIZE=false          # Auto sync schema (chỉ dùng development)
DB_LOGGING=true               # Enable query logging
DB_RETRY_ATTEMPTS=5           # Số lần retry khi connection fail
DB_RETRY_DELAY=3000           # Delay giữa các lần retry (ms)
```

## Ví dụ cấu hình đầy đủ

### PostgreSQL (Production)
```env
DB_TYPE=postgres
DB_HOST=db.example.com
DB_PORT=5432
DB_USERNAME=myuser
DB_PASSWORD=secure_password
DB_DATABASE=myapp
DB_SYNCHRONIZE=false
DB_LOGGING=false
DB_SSL=true
```

### MySQL (Development)
```env
DB_TYPE=mysql
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=root
DB_DATABASE=nest_base
DB_SYNCHRONIZE=true
DB_LOGGING=true
```

### SQLite (Testing)
```env
DB_TYPE=sqlite
DB_DATABASE=test.sqlite
DB_SYNCHRONIZE=true
DB_LOGGING=true
```

## Migration

Khi thay đổi database type, bạn có thể cần:

1. Tạo lại migrations
2. Chạy migrations mới
3. Kiểm tra entities có tương thích với database type mới

## Lưu ý

- **PostgreSQL/MySQL/MariaDB**: Cần server riêng, phù hợp cho production
- **MongoDB**: NoSQL database, cần cấu hình khác một chút
- **MSSQL**: Chủ yếu dùng trên Windows Server

## Troubleshooting

### Lỗi "Cannot find module"
- Cài đặt driver tương ứng với database type bạn chọn

### Lỗi connection
- Kiểm tra database server đang chạy
- Kiểm tra credentials trong `.env`
- Kiểm tra firewall/network

### Lỗi type mismatch
- Một số database types có syntax khác nhau
- Kiểm tra entities có tương thích với database type

