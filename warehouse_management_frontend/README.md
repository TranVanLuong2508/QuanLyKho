# Hệ Thống Quản Lý Kho & Chuỗi Cung Ứng - Frontend

Ứng dụng web quản lý kho hàng và chuỗi cung ứng được xây dựng với Next.js 16, React 19, và TypeScript.

## 🚀 Tính năng

### Quản lý cơ bản
- ✅ **Dashboard**: Tổng quan hệ thống với biểu đồ tương tác
- ✅ **Quản lý kho**: Thêm, sửa, xóa kho hàng
- ✅ **Quản lý sản phẩm**: Quản lý danh mục giày dép
- ✅ **Quản lý nhà cung cấp**: Quản lý thông tin nhà cung cấp

### Giao dịch
- ✅ **Nhập kho**: Tạo phiếu nhập hàng từ nhà cung cấp
- ✅ **Xuất kho**: Tạo phiếu xuất (bán hàng, sản xuất, chuyển kho)
- ✅ **Tồn kho**: Theo dõi số lượng tồn kho theo thời gian thực

### Phân tích & Báo cáo
- ✅ **Báo cáo**: Phân tích tồn kho, sản phẩm bán chạy/chậm
- ✅  **Cảnh báo**: Cảnh báo tồn kho thấp/cao
- ✅ **Chuỗi cung ứng**: Theo dõi luồng hàng hóa

## 🛠️ Công nghệ

- **Framework**: Next.js 16 (App Router)
- **UI**: React 19, TypeScript
- **Styling**: Tailwind CSS 4
- **Components**: Radix UI, shadcn/ui
- **Charts**: Recharts
- **State Management**: React Query (TanStack Query)
- **API Client**: Axios

## 📦 Cài đặt

```bash
# Clone repository
git clone <repository-url>
cd warehouse_management_frontend

# Cài đặt dependencies
npm install

# Cấu hình environment
cp .env.example .env.local
# Chỉnh sửa .env.local với API URL của backend

# Chạy development server
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) để xem ứng dụng.

## 🔐 Đăng nhập

Sử dụng một trong các tài khoản sau (password: `Password123!`):

| Email | Vai trò | Quyền hạn |
|-------|---------|-----------|
| admin@warehouse.com | BUSINESS_MANAGER | Toàn quyền |
| manager@warehouse.com | WAREHOUSE_MANAGER | Quản lý kho |
| staff1@warehouse.com | WAREHOUSE_STAFF | Nhân viên kho |

## 📁 Cấu trúc dự án

```
warehouse_management_frontend/
├── app/
│   ├── dashboard/          # Các trang chính
│   │   ├── alerts/        # Cảnh báo tồn kho
│   │   ├── inbound/       # Nhập kho
│   │   ├── outbound/      # Xuất kho
│   │   ├── products/      # Sản phẩm
│   │   ├── reports/       # Báo cáo
│   │   ├── stock/         # Tồn kho
│   │   ├── suppliers/     # Nhà cung cấp
│   │   ├── supply-chain/  # Chuỗi cung ứng
│   │   ├── warehouses/    # Kho hàng
│   │   └── components/    # Components dùng chung
│   ├── login/             # Trang đăng nhập
│   └── page.tsx          # Trang chủ
├── components/
│   ├── modals/           # Modal components
│   └── ui/               # shadcn/ui components
├── lib/
│   ├── api/              # API clients
│   └── types.ts          # TypeScript types
└── public/               # Static assets
```

## 🎨 Giao diện

- **Dashboard**: Thống kê tổng quan với biểu đồ
- **Giao dịch**: Form tạo phiếu nhập/xuất với validation
- **Báo cáo**: Biểu đồ tương tác (Bar, Pie, Line charts)
- **Cảnh báo**: Quản lý cảnh báo tồn kho với bộ lọc
- **Responsive**: Tối ưu cho mobile và desktop

## 🔄 API Integration

Backend API chạy tại `http://localhost:3001` (mặc định).

Các endpoint chính:
- `/auth/*` - Authentication
- `/warehouses/*` - Quản lý kho
- `/products/*` - Quản lý sản phẩm
- `/suppliers/*` - Quản lý nhà cung cấp
- `/inbound/*` - Giao dịch nhập kho
- `/outbound/*` - Giao dịch xuất kho
- `/stock/*` - Tồn kho
- `/alerts/*` - Cảnh báo
- `/reports/*` - Báo cáo
- `/supply-chain/*` - Chuỗi cung ứng

## 📝 Scripts

```bash
# Development
npm run dev

# Build production
npm run build

# Start production server
npm run start

# Lint
npm run lint
```

## 🐳 Docker

```bash
# Build image
docker build -t warehouse-frontend .

# Run container
docker run -p 3000:3000 warehouse-frontend
```

## 📄 License

Private - CTU Project
