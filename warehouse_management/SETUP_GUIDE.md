# Hướng dẫn Setup Nhanh - PostgreSQL + TypeORM

## Yêu cầu

- Docker và Docker Compose
- Node.js 18+
- npm hoặc yarn

## Các bước cài đặt

### 1. Clone và cài đặt dependencies

```bash
cd warehouse_management
npm install
```

### 2. Cấu hình môi trường

```bash
# Copy file .env.example thành .env
cp .env.example .env

# Chỉnh sửa .env nếu cần (mặc định đã OK)
```

Nội dung .env:

```env
DB_HOST=localhost
DB_PORT=6000
DB_USERNAME=warehouse_user
DB_PASSWORD=warehouse_pass
DB_NAME=warehouse_db
DATABASE_URL="postgresql://warehouse_user:warehouse_pass@localhost:6000/warehouse_db"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="24h"
PORT=3001
NODE_ENV="development"
```

### 3. Khởi động PostgreSQL

```bash
# Từ thư mục gốc dự án
cd ..
docker-compose up -d postgres
```

Kiểm tra database đang chạy:

```bash
docker-compose ps
```

### 4. Chạy ứng dụng

```bash
cd warehouse_management

# Development mode với auto-reload
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

### 5. Truy cập ứng dụng

- Backend API: http://localhost:3001
- API Documentation: http://localhost:3001/api (nếu có Swagger)

## Quản lý Database

### TypeORM Auto Synchronize (Development)

Trong development mode, TypeORM sẽ tự động tạo/cập nhật schema khi có thay đổi entities.

### Tạo Migration thủ công (Production)

```bash
# Generate migration từ entities
npm run migration:generate -- src/database/migrations/InitialSchema

# Chạy migrations
npm run migration:run

# Rollback migration
npm run migration:revert
```

### Kết nối trực tiếp đến database

```bash
# Sử dụng psql
docker exec -it warehouse_postgres psql -U warehouse_user -d warehouse_db

# Hoặc sử dụng GUI tools:
# - pgAdmin: http://localhost (nếu đã setup trong docker-compose)
# - DBeaver, TablePlus, hoặc DataGrip
```

Connection string:

```
postgresql://warehouse_user:warehouse_pass@localhost:6000/warehouse_db
```

## Troubleshooting

### Port 6000 đã được sử dụng

```bash
# Kiểm tra process đang dùng port 6000
netstat -ano | findstr :6000

# Thay đổi port trong .env và docker-compose.yml
```

### Database connection refused

```bash
# Kiểm tra PostgreSQL container
docker-compose ps

# Restart PostgreSQL
docker-compose restart postgres

# Xem logs
docker-compose logs postgres
```

### Reset database hoàn toàn

```bash
# Dừng và xóa tất cả containers và volumes
docker-compose down -v

# Khởi động lại
docker-compose up -d postgres

# Chạy lại app để auto-sync schema
cd warehouse_management
npm run start:dev
```

### Lỗi "Cannot find module"

```bash
# Xóa node_modules và reinstall
rm -rf node_modules package-lock.json
npm install
```

## So sánh với Prisma

| Feature       | Prisma               | TypeORM                       |
| ------------- | -------------------- | ----------------------------- |
| Migrations    | `prisma migrate dev` | `npm run migration:run`       |
| Schema Sync   | Auto with migrate    | Auto with `synchronize: true` |
| Query Builder | Type-safe            | QueryBuilder API              |
| Studio/GUI    | `prisma studio`      | pgAdmin / DBeaver             |
| Seeding       | `prisma db seed`     | Custom TypeORM seeder         |

## Các file quan trọng

- `src/database/database.module.ts` - Cấu hình TypeORM
- `src/database/data-source.ts` - DataSource cho migrations
- `ormconfig.ts` - Config cho TypeORM CLI
- `.env` - Environment variables
- `docker-compose.yml` - PostgreSQL setup (port 6000)

## Next Steps

1. Tạo user đầu tiên qua API endpoint `/auth/register`
2. Login để lấy JWT token
3. Sử dụng token để truy cập các protected endpoints
4. Tạo warehouse, products, suppliers, etc.

Xem chi tiết hơn trong [MIGRATION_TYPEORM.md](../MIGRATION_TYPEORM.md)
