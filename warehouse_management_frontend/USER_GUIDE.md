# Hướng dẫn sử dụng Hệ thống Quản lý Kho & Chuỗi Cung Ứng

## Mục lục
1. [Giới thiệu](#giới-thiệu)
2. [Đăng nhập](#đăng-nhập)
3. [Dashboard](#dashboard)
4. [Quản lý Kho](#quản-lý-kho)
5. [Quản lý Sản phẩm](#quản-lý-sản-phẩm)
6. [Quản lý Nhà cung cấp](#quản-lý-nhà-cung-cấp)
7. [Nhập kho](#nhập-kho)
8. [Xuất kho](#xuất-kho)
9. [Tồn kho](#tồn-kho)
10. [Báo cáo](#báo-cáo)
11. [Cảnh báo](#cảnh-báo)
12. [Chuỗi cung ứng](#chuỗi-cung-ứng)

---

## Giới thiệu

Hệ thống Quản lý Kho & Chuỗi Cung Ứng giúp doanh nghiệp:
- Quản lý kho hàng và sản phẩm hiệu quả
- Theo dõi nhập/xuất kho chi tiết
- Giám sát tồn kho theo thời gian thực
- Phân tích và báo cáo toàn diện
- Cảnh báo tồn kho thấp/cao tự động

## Đăng nhập

1. Truy cập `http://localhost:3000`
2. Nhập email và mật khẩu
3. Nhấn **Đăng nhập**

**Tài khoản mẫu**:
- Email: `admin@warehouse.com`
- Mật khẩu: `Password123!`

### Phân quyền người dùng

| Vai trò | Quyền hạn |
|---------|-----------|
| **WAREHOUSE_STAFF** (Nhân viên kho) | - Xem sản phẩm, kho, tồn kho<br>- Tạo phiếu nhập/xuất |
| **WAREHOUSE_MANAGER** (Quản lý kho) | - Tất cả quyền của nhân viên<br>- Quản lý sản phẩm, nhà cung cấp<br>- Xem báo cáo, cảnh báo |
| **BUSINESS_MANAGER** (Quản lý doanh nghiệp) | - Toàn quyền hệ thống<br>- Quản lý người dùng<br>- Xem tất cả báo cáo |

---

## Dashboard

Dashboard hiển thị tổng quan hệ thống với:

### Thẻ thống kê
- **Tổng sản phẩm**: Số lượng sản phẩm trong hệ thống
- **Tổng kho**: Số lượng kho đang hoạt động
- **Nhà cung cấp**: Số lượng nhà cung cấp
- **Tổng tồn kho**: Tổng số sản phẩm trong kho
- **Cảnh báo**: Số cảnh báo chưa giải quyết
- **Nhập/Xuất hôm nay**: Giao dịch trong ngày

### Biểu đồ
- **Tồn kho theo kho**: Biểu đồ cột so sánh tồn kho giữa các kho
- **Tồn kho theo danh mục**: Biểu đồ tròn phân bổ sản phẩm theo danh mục

---

## Quản lý Kho

### Xem danh sách kho
1. Chọn **Kho hàng** từ menu
2. Xem danh sách kho với thông tin: Mã kho, Tên, Địa chỉ, Trạng thái

### Thêm kho mới
1. Nhấn **Thêm kho**
2. Nhập thông tin:
   - Mã kho (VD: KHO-HN, KHO-DN)
   - Tên kho
   - Địa chỉ
   - Trạng thái (Hoạt động/Không hoạt động)
3. Nhấn **Lưu**

### Sửa kho
1. Nhấn **Sửa** trên kho cần chỉnh sửa
2. Cập nhật thông tin
3. Nhấn **Lưu**

### Xóa kho
1. Nhấn **Xóa** trên kho cần xóa
2. Xác nhận xóa kho

---

## Quản lý Sản phẩm

### Xem danh sách sản phẩm
Chọn **Sản phẩm (Giày)** để xem danh sách sản phẩm với thông tin:
- SKU (Mã sản phẩm)
- Tên sản phẩm
- Thương hiệu
- Size, Màu sắc
- Danh mục
- Giá

### Thêm sản phẩm mới
1. Nhấn **Thêm sản phẩm**
2. Nhập đầy đủ thông tin sản phẩm
3. Nhấn **Lưu**

### Tìm kiếm sản phẩm
- Sử dụng ô tìm kiếm để lọc theo tên, SKU, hoặc thương hiệu

---

## Quản lý Nhà cung cấp

### Xem danh sách nhà cung cấp
Chọn **Nhà cung cấp** để xem thông tin:
- Mã nhà cung cấp
- Tên
- Người liên hệ
- Số điện thoại, Email
- Địa chỉ

### Thêm nhà cung cấp
1. Nhấn **Thêm nhà cung cấp**
2. Nhập thông tin:
   - Mã nhà cung cấp
   - Tên công ty
   - Loại (Nhà cung cấp/Nhà phân phối/Đối tác vận chuyển)
   - Thông tin liên hệ
3. Nhấn **Lưu**

---

## Nhập kho

### Tạo phiếu nhập kho
1. Chọn **Nhập kho** từ menu
2. Nhấn **Tạo phiếu nhập**
3. Chọn:
   - Kho nhận hàng
   - Nhà cung cấp
4. Thêm sản phẩm:
   - Chọn sản phẩm
   - Nhập số lượng
   - Nhập đơn giá
5. Nhập ghi chú (tùy chọn)
6. Nhấn **Tạo phiếu nhập**

### Xem chi tiết phiếu nhập
1. Nhấn **Xem** trên phiếu nhập
2. Xem thông tin:
   - Thông tin kho và nhà cung cấp
   - Danh sách sản phẩm nhập
   - Số lượng và giá tiền
   - Tổng tiền

---

## Xuất kho

### Tạo phiếu xuất kho
1. Chọn **Xuất kho** từ menu
2. Nhấn **Tạo phiếu xuất**
3. Chọn:
   - Kho xuất hàng
   - Loại xuất (Bán hàng/Sản xuất/Chuyển kho)
   - Đích đến (nếu có)
4. Thêm sản phẩm:
   - Chọn sản phẩm
   - Nhập số lượng
   - Nhập đơn giá
5. Nhập ghi chú (tùy chọn)
6. Nhấn **Tạo phiếu xuất**

### Loại xuất kho
- **Bán hàng**: Xuất hàng để bán cho khách hàng
- **Sản xuất**: Xuất nguyên liệu cho sản xuất
- **Chuyển kho**: Chuyển hàng giữa các kho

---

## Tồn kho

### Xem tồn kho
Chọn **Tồn kho** để xem:
- Sản phẩm tồn kho tại từng kho
- Số lượng hiện tại
- Ngưỡng tối thiểu/tối đa
- Trạng thái tồn kho

### Trạng thái tồn kho
- 🟢 **Bình thường**: Tồn kho trong ngưỡng cho phép
- 🟡 **Thấp**: Tồn kho dưới ngưỡng tối thiểu
- 🔴 **Cao**: Tồn kho vượt ngưỡng tối đa

---

## Báo cáo

### Tổng quan tồn kho
Biểu đồ và thống kê:
- Tồn kho theo kho (biểu đồ cột)
- Tồn kho theo danh mục (biểu đồ tròn)

### Phân tích sản phẩm
**Sản phẩm bán chạy**:
- Top 10 sản phẩm có doanh số cao nhất
- Thông tin: Tên, thương hiệu, số lượng đã bán

**Sản phẩm chậm luân chuyển**:
- Top 10 sản phẩm ít được xuất kho
- Gợi ý: Xem xét giảm giá hoặc ngừng nhập

### Xuất báo cáo
Nhấn **Xuất báo cáo** để tải file Excel/PDF

---

## Cảnh báo

### Xem cảnh báo
Chọn **Cảnh báo** để xem:
- Cảnh báo tồn kho thấp
- Cảnh báo tồn kho cao
- Thông tin chi tiết: Sản phẩm, kho, số lượng

### Lọc cảnh báo
- **Hoạt động**: Cảnh báo chưa giải quyết
- **Đã giải quyết**: Cảnh báo đã xử lý
- **Tất cả**: Tất cả cảnh báo

### Giải quyết cảnh báo
1. Nhấn **Giải quyết** trên cảnh báo
2. Thực hiện hành động cần thiết:
   - Tồn kho thấp: Tạo phiếu nhập thêm hàng
   - Tồn kho cao: Tạo chương trình khuyến mãi

---

## Chuỗi cung ứng

### Theo dõi luồng hàng
Chọn **Chuỗi cung ứng** để xem:
- Lịch sử luân chuyển hàng hóa
- Từ nhà cung cấp → kho → khách hàng
- Số lượng và thời gian

### Lọc theo sản phẩm
1. Chọn sản phẩm từ dropdown
2. Xem timeline chi tiết của sản phẩm đó

### Thống kê chuỗi cung ứng
- Tổng số giao dịch
- Số sản phẩm theo dõi
- Tổng số lượng luân chuyển

---

## Mẹo sử dụng

### Quy trình làm việc đề xuất
1. **Sáng**: Kiểm tra dashboard và cảnh báo
2. **Trong ngày**: Xử lý nhập/xuất kho
3. **Chiều**: Kiểm tra tồn kho
4. **Cuối tuần**: Xem báo cáo và phân tích

### Phím tắt
- `Ctrl + K`: Tìm kiếm nhanh (đang phát triển)
- `Esc`: Đóng modal

### Hỗ trợ
Liên hệ quản trị viên nếu gặp vấn đề kỹ thuật.

---

**Phiên bản**: 1.0.0  
**Cập nhật lần cuối**: 25/01/2026
