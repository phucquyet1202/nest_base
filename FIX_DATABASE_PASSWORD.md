# Fix Database Password Error

## Lỗi: "password authentication failed for user postgres"

Lỗi này xảy ra khi password trong file `.env` không khớp với password thực tế của PostgreSQL.

## Giải pháp nhanh

### Bước 1: Kiểm tra password hiện tại

Thử kết nối bằng psql:

```bash
psql -U postgres -h localhost
```

Nếu vào được → dùng password đó trong `.env`  
Nếu không vào được → cần reset password

### Bước 2: Reset password PostgreSQL (Windows)

#### Cách 1: Qua pgAdmin
1. Mở pgAdmin
2. Connect to server
3. Right-click vào user `postgres` → Properties
4. Tab "Definition" → đổi password
5. Save

#### Cách 2: Qua Command Line

1. Tìm file `pg_hba.conf`:
   - Thường ở: `C:\Program Files\PostgreSQL\XX\data\pg_hba.conf`
   - Hoặc tìm trong Services → PostgreSQL → Properties → Path to executable

2. Backup file `pg_hba.conf`:
   ```bash
   copy "C:\Program Files\PostgreSQL\XX\data\pg_hba.conf" "C:\Program Files\PostgreSQL\XX\data\pg_hba.conf.backup"
   ```

3. Mở file `pg_hba.conf` và tìm dòng:
   ```
   # IPv4 local connections:
   host    all             all             127.0.0.1/32            md5
   ```
   
   Đổi `md5` thành `trust`:
   ```
   host    all             all             127.0.0.1/32            trust
   ```

4. Restart PostgreSQL service:
   ```bash
   # Tìm service name
   sc query type= service | findstr PostgreSQL
   
   # Restart (thay PostgreSQL-X64-XX bằng service name thực tế)
   net stop PostgreSQL-X64-XX
   net start PostgreSQL-X64-XX
   ```

5. Kết nối và đổi password:
   ```bash
   psql -U postgres
   ```
   
   Trong psql:
   ```sql
   ALTER USER postgres WITH PASSWORD 'your_new_password';
   \q
   ```

6. Đổi lại `trust` → `md5` trong `pg_hba.conf`

7. Restart PostgreSQL service lại

8. Cập nhật password trong `.env`:
   ```env
   DB_PASSWORD=your_new_password
   ```

### Bước 3: Test connection

```bash
psql -U postgres -h localhost -d nest_base
```

Nếu vào được → OK!

### Bước 4: Restart ứng dụng

```bash
pnpm run start:dev
```

## Các lỗi khác thường gặp

### "database does not exist"
```sql
CREATE DATABASE nest_base;
```

### "connection refused"
- PostgreSQL service không chạy
- Kiểm tra: Services → PostgreSQL → Start

### "timeout"
- Firewall chặn
- Port không đúng
- Network issue

## Kiểm tra PostgreSQL đang chạy

```bash
# Windows
sc query type= service | findstr PostgreSQL

# Hoặc vào Services (services.msc) và tìm PostgreSQL
```

## Test connection string

```bash
psql "postgresql://postgres:your_password@localhost:5432/nest_base"
```

Nếu vào được → connection string đúng!

