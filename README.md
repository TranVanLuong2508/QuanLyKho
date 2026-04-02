# Hệ Thống Quản Lý Kho & Chuỗi Cung Ứng

Hệ thống quản lý kho hàng và chuỗi cung ứng toàn diện được xây dựng với NestJS (Backend) và Next.js (Frontend).

## Mục Lục

- [Tổng Quan](#tổng-quan)
- [Công Nghệ Sử Dụng](#công-nghệ-sử-dụng)
- [Yêu Cầu Hệ Thống](#yêu-cầu-hệ-thống)
- [Cài Đặt](#cài-đặt)
- [Chạy Database](#chạy-database)
- [Seed Dữ Liệu](#seed-dữ-liệu)
- [Chạy Dự Án](#chạy-dự-án)
- [Cấu Trúc Dự Án](#cấu-trúc-dự-án)
- [API Documentation](#api-documentation)
- [Tài Khoản Mặc Định](#tài-khoản-mặc-định)

## Tổng Quan

Hệ thống quản lý kho hàng chuyên nghiệp với các tính năng:

### Backend Features

- Xác thực & phân quyền người dùng (JWT)
- Quản lý kho hàng, sản phẩm, nhà cung cấp
- Quản lý tồn kho theo thời gian thực
- Giao dịch nhập/xuất kho
- Cảnh báo tồn kho (thấp/cao)
- Báo cáo & phân tích
- Theo dõi chuỗi cung ứng

### Frontend Features

- Dashboard trực quan với biểu đồ
- Giao diện quản lý kho, sản phẩm, nhà cung cấp
- Quản lý giao dịch nhập/xuất
- Theo dõi tồn kho
- Báo cáo & phân tích
- Cảnh báo thông minh

## Công Nghệ Sử Dụng

### Backend

- **Framework**: NestJS 11
- **Database**: PostgreSQL 15
- **ORM**: TypeORM 0.3.28
- **Authentication**: JWT, Passport
- **Language**: TypeScript

### Frontend

- **Framework**: Next.js 16 (App Router)
- **UI Library**: React 19
- **Styling**: Tailwind CSS 4
- **Components**: Radix UI, shadcn/ui
- **Charts**: Recharts
- **State Management**: TanStack Query
- **Language**: TypeScript

### DevOps

- **Containerization**: Docker & Docker Compose
- **Database**: PostgreSQL (Docker)

## Yêu Cầu Hệ Thống

- **Node.js**: >= 18.0.0
- **npm**: >= 9.0.0
- **Docker**: >= 20.10.0
- **Docker Compose**: >= 2.0.0
- **Git**: >= 2.0.0

## Cài Đặt

### 1. Clone Repository

```bash
git clone https://github.com/TranVanLuong2508/Warehouse_Management.git
cd Warehouse_Management
```

### 2. Cài Đặt Dependencies

#### Backend

```bash
cd warehouse_management
npm install
```

#### Frontend

```bash
cd warehouse_management_frontend
npm install
```

### 3. Cấu Hình Environment Variables

#### Backend (.env)

Tạo file `.env` trong thư mục `warehouse_management`:

```bash
cd warehouse_management
cp .env.example .env
```

Nội dung file `.env`:

```env
# Database
DB_HOST=localhost
DB_PORT=6000
DB_USERNAME=warehouse_user
DB_PASSWORD=warehouse_pass
DB_NAME=warehouse_db
DATABASE_URL="postgresql://warehouse_user:warehouse_pass@localhost:6000/warehouse_db"

# JWT
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="24h"

# Application
PORT=3001
NODE_ENV="development"
```

#### Frontend (.env.local)

Tạo file `.env.local` trong thư mục `warehouse_management_frontend`:

```bash
cd warehouse_management_frontend
cp .env.example .env.local
```

Nội dung file `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Chạy Database

### Khởi động PostgreSQL với Docker

Từ thư mục gốc của dự án:

```bash
# Khởi động database
docker-compose up -d postgres

# Kiểm tra trạng thái
docker-compose ps

# Xem logs
docker-compose logs -f postgres
```

### Kiểm tra kết nối Database

```bash
# Kết nối vào PostgreSQL container
docker exec -it warehouse_postgres psql -U warehouse_user -d warehouse_db

# Hoặc từ máy local (nếu đã cài PostgreSQL client)
psql -h localhost -p 6000 -U warehouse_user -d warehouse_db
```

### Dừng Database

```bash
docker-compose down

# Xóa cả volume (dữ liệu sẽ bị mất)
docker-compose down -v
```

## Seed Dữ Liệu

### Cách 1: Sử dụng script seed (Khuyến nghị)

Từ thư mục `warehouse_management`:

```bash
cd warehouse_management
npm run seed
```

Script sẽ tạo:

- 2 người dùng (admin và user)
- 2 kho hàng
- 5 nhà cung cấp
- 20 sản phẩm (giày dép)
- Dữ liệu tồn kho
- Giao dịch nhập/xuất mẫu
- Cảnh báo tồn kho

### Cách 2: Database tự động sync (Development)

Trong development mode, TypeORM sẽ tự động tạo/cập nhật schema khi khởi động ứng dụng:

```bash
cd warehouse_management
npm run start:dev
```

**Lưu ý**: Chỉ sử dụng auto-sync trong development. Đối với production, hãy sử dụng migrations.

### Xem kết quả seed

Kết quả seed được ghi trong file `warehouse_management/seed_output.txt`

## Chạy Dự Án

### Development Mode

#### 1. Chạy Backend

Từ thư mục `warehouse_management`:

```bash
cd warehouse_management

# Development mode với auto-reload
npm run start:dev

# Hoặc
npm run dev
```

Backend sẽ chạy tại: `http://localhost:3001`

#### 2. Chạy Frontend

Mở terminal mới, từ thư mục `warehouse_management_frontend`:

```bash
cd warehouse_management_frontend

# Development mode
npm run dev
```

Frontend sẽ chạy tại: `http://localhost:3000`

### Production Mode

#### Backend

```bash
cd warehouse_management

# Build
npm run build

# Chạy production
npm run start:prod
```

#### Frontend

```bash
cd warehouse_management_frontend

# Build
npm run build

# Chạy production
npm run start
```

### Chạy tất cả với Docker Compose (Tùy chọn)

Từ thư mục gốc:

```bash
# Chạy tất cả services
docker-compose up -d

# Xem logs
docker-compose logs -f

# Dừng tất cả
docker-compose down
```

**Lưu ý**: Cần uncomment phần backend service trong `docker-compose.yml` nếu muốn chạy backend bằng Docker.

## Cấu Trúc Dự Án

```
QuanLyKho/
├── docker-compose.yml              # Docker configuration
├── README.md                       # File này
│
├── warehouse_management/           # Backend (NestJS)
│   ├── src/
│   │   ├── app.module.ts
│   │   ├── main.ts
│   │   ├── auth/                  # Xác thực & JWT
│   │   ├── users/                 # Quản lý người dùng
│   │   ├── warehouses/            # Quản lý kho
│   │   ├── products/              # Quản lý sản phẩm
│   │   ├── suppliers/             # Quản lý nhà cung cấp
│   │   ├── stock/                 # Quản lý tồn kho
│   │   ├── inbound/               # Giao dịch nhập kho
│   │   ├── outbound/              # Giao dịch xuất kho
│   │   ├── alerts/                # Cảnh báo
│   │   ├── reports/               # Báo cáo
│   │   ├── supply-chain/          # Chuỗi cung ứng
│   │   └── database/              # Database config & seeder
│   ├── package.json
│   ├── tsconfig.json
│   └── README.md
│
└── warehouse_management_frontend/  # Frontend (Next.js)
    ├── app/                       # Next.js App Router
    │   ├── dashboard/             # Dashboard pages
    │   ├── login/                 # Login page
    │   └── layout.tsx
    ├── components/                # React components
    │   ├── ui/                    # shadcn/ui components
    │   └── modals/                # Modal components
    ├── lib/                       # Utilities
    │   ├── api/                   # API clients
    │   └── types.ts               # TypeScript types
    ├── context/                   # React Context
    ├── package.json
    └── README.md
```

## API Documentation

### Base URL

```
http://localhost:3001
```

### Endpoints chính

#### Authentication

- `POST /auth/login` - Đăng nhập
- `POST /auth/register` - Đăng ký
- `GET /auth/profile` - Lấy thông tin user

#### Warehouses

- `GET /warehouses` - Danh sách kho
- `POST /warehouses` - Tạo kho mới
- `GET /warehouses/:id` - Chi tiết kho
- `PATCH /warehouses/:id` - Cập nhật kho
- `DELETE /warehouses/:id` - Xóa kho

#### Products

- `GET /products` - Danh sách sản phẩm
- `POST /products` - Tạo sản phẩm
- `GET /products/:id` - Chi tiết sản phẩm
- `PATCH /products/:id` - Cập nhật sản phẩm
- `DELETE /products/:id` - Xóa sản phẩm

#### Suppliers

- `GET /suppliers` - Danh sách nhà cung cấp
- `POST /suppliers` - Tạo nhà cung cấp
- `GET /suppliers/:id` - Chi tiết nhà cung cấp
- `PATCH /suppliers/:id` - Cập nhật nhà cung cấp
- `DELETE /suppliers/:id` - Xóa nhà cung cấp

#### Stock

- `GET /stock` - Danh sách tồn kho
- `GET /stock/:warehouseId/:productId` - Tồn kho theo kho và sản phẩm

#### Inbound

- `GET /inbound` - Danh sách phiếu nhập
- `POST /inbound` - Tạo phiếu nhập
- `GET /inbound/:id` - Chi tiết phiếu nhập

#### Outbound

- `GET /outbound` - Danh sách phiếu xuất
- `POST /outbound` - Tạo phiếu xuất
- `GET /outbound/:id` - Chi tiết phiếu xuất

#### Alerts

- `GET /alerts` - Danh sách cảnh báo
- `PATCH /alerts/:id/resolve` - Giải quyết cảnh báo

#### Reports

- `GET /reports/inventory-summary` - Báo cáo tổng hợp tồn kho
- `GET /reports/top-products` - Sản phẩm bán chạy
- `GET /reports/slow-moving` - Sản phẩm bán chậm

## Tài Khoản Mặc Định

Sau khi seed dữ liệu, bạn có thể đăng nhập với các tài khoản sau:

### Admin

- **Email**: admin@warehouse.com
- **Password**: Admin@123
- **Role**: Admin (full access)

### User

- **Email**: user@warehouse.com
- **Password**: User@123
- **Role**: User (limited access)

## Scripts Hữu Ích

### Backend Scripts

```bash
# Development
npm run start:dev          # Chạy dev mode với auto-reload
npm run start:debug        # Chạy debug mode

# Production
npm run build              # Build project
npm run start:prod         # Chạy production

# Database
npm run seed               # Seed dữ liệu
npm run migration:generate # Tạo migration
npm run migration:run      # Chạy migrations
npm run migration:revert   # Rollback migration

# Testing
npm run test               # Chạy unit tests
npm run test:e2e           # Chạy e2e tests
npm run test:cov           # Test coverage

# Code Quality
npm run lint               # Lint code
npm run format             # Format code
```

### Frontend Scripts

```bash
# Development
npm run dev                # Chạy dev server

# Production
npm run build              # Build project
npm run start              # Chạy production

# Code Quality
npm run lint               # Lint code
```

## Troubleshooting

### Database Connection Error

```bash
# Kiểm tra PostgreSQL container
docker-compose ps

# Restart database
docker-compose restart postgres

# Xem logs
docker-compose logs postgres
```

### Port already in use

```bash
# Kiểm tra port đang sử dụng
# Windows
netstat -ano | findstr :3001
netstat -ano | findstr :3000
netstat -ano | findstr :6000

# Kill process
taskkill /PID <PID> /F
```

### Clear node_modules và reinstall

```bash
# Backend
cd warehouse_management
rm -rf node_modules package-lock.json
npm install

# Frontend
cd warehouse_management_frontend
rm -rf node_modules package-lock.json
npm install
```

### Reset Database

```bash
# Dừng và xóa volume
docker-compose down -v

# Khởi động lại
docker-compose up -d postgres

# Seed lại dữ liệu
cd warehouse_management
npm run seed
```

## Lưu Ý

1. **Environment Variables**: Đảm bảo đã tạo file `.env` cho backend và `.env.local` cho frontend
2. **Database**: Phải khởi động PostgreSQL trước khi chạy backend
3. **Port**: Backend chạy port 3001, Frontend port 3000, Database port 6000
4. **Auto-sync**: Chỉ dùng trong development, production nên dùng migrations
5. **Seed Data**: Chạy seed sau khi database đã khởi động và schema đã được tạo
