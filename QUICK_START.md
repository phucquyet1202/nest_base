# Quick Start - Database Setup

## Lỗi "password authentication failed"

Lỗi này xảy ra khi **password trong file .env không khớp với password của PostgreSQL**.

## Fix PostgreSQL Connection

### Bước 1: Kiểm tra file `.env`

Đảm bảo có các giá trị sau:

```env
DB_TYPE=postgres
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_actual_password  # ⚠️ Thay bằng password thật của bạn
DB_DATABASE=nest_base
```

### Bước 2: Kiểm tra PostgreSQL password

**Cách 1: Reset password PostgreSQL (Windows)**

1. Mở Command Prompt as Administrator
2. Chạy:
```bash
psql -U postgres
```

Nếu không vào được, thử:
```bash
# Tìm PostgreSQL service
sc query postgresql-x64-XX

# Hoặc vào Services và tìm PostgreSQL
```

**Cách 2: Kiểm tra password hiện tại**

Thử kết nối bằng psql:
```bash
psql -U postgres -h localhost
```

Nếu vào được, password đang dùng là đúng. Nếu không, cần reset password.

**Cách 3: Reset password trong PostgreSQL**

1. Tìm file `pg_hba.conf` (thường ở `C:\Program Files\PostgreSQL\XX\data\`)
2. Tạm thời đổi `md5` thành `trust` cho localhost
3. Restart PostgreSQL service
4. Kết nối và đổi password:
```sql
ALTER USER postgres WITH PASSWORD 'new_password';
```
5. Đổi lại `trust` thành `md5` trong `pg_hba.conf`
6. Restart PostgreSQL service
7. Cập nhật password trong `.env`

### Bước 3: Tạo database

```sql
CREATE DATABASE nest_base;
```

### Bước 4: Test connection

```bash
psql -U postgres -h localhost -d nest_base
```

Nếu vào được, connection đã OK!

---

## Các database types khác

Xem file `DATABASE_TYPES.md` để biết cách setup các database types khác.

