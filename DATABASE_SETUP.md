# Database Setup Guide

## Lỗi "password authentication failed for user postgres"

Lỗi này xảy ra khi thông tin đăng nhập database không đúng. Hãy làm theo các bước sau:

### 1. Kiểm tra file .env

Đảm bảo file `.env` có các thông tin sau:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_actual_password
DB_DATABASE=nest_base
```

**Lưu ý**: Thay `your_actual_password` bằng mật khẩu thực tế của PostgreSQL trên máy bạn.

### 2. Kiểm tra PostgreSQL đang chạy

```bash
# Windows
# Kiểm tra trong Services hoặc:
sc query postgresql-x64-XX

# Linux/Mac
sudo systemctl status postgresql
# hoặc
brew services list
```

### 3. Kiểm tra kết nối thủ công

Thử kết nối bằng psql:

```bash
psql -U postgres -h localhost -p 5432
```

Nếu thành công, bạn sẽ thấy prompt `postgres=#`. Nếu không, kiểm tra:
- PostgreSQL có đang chạy không?
- Username và password có đúng không?
- Port có đúng không? (mặc định là 5432)

### 4. Tạo database

Nếu chưa có database, tạo mới:

```sql
CREATE DATABASE nest_base;
```

### 5. Kiểm tra quyền truy cập

Đảm bảo user `postgres` có quyền truy cập database:

```sql
GRANT ALL PRIVILEGES ON DATABASE nest_base TO postgres;
```

### 6. Các lỗi thường gặp khác

#### "connection refused"
- PostgreSQL không chạy
- Port không đúng
- Firewall chặn kết nối

#### "database does not exist"
- Tạo database trước: `CREATE DATABASE nest_base;`

#### "timeout"
- Kiểm tra network
- Kiểm tra PostgreSQL có đang chạy không
- Tăng timeout trong config nếu cần

### 7. Test connection

Sau khi cấu hình xong, restart ứng dụng:

```bash
pnpm run start:dev
```

Kiểm tra health endpoint:

```bash
curl http://localhost:3000/health
```

Response sẽ hiển thị trạng thái database connection.

### 8. Troubleshooting

Nếu vẫn gặp lỗi, kiểm tra logs trong terminal để xem thông báo lỗi chi tiết.

Logs sẽ hiển thị:
- Host, port, database name đang kết nối
- Số lần retry
- Thông báo lỗi chi tiết

