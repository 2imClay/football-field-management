# Kế hoạch triển khai: Admin Dashboard Quản lý Sân Bóng Nhân Tạo

Dưới đây là kế hoạch chi tiết để thiết kế và lập trình giao diện Dashboard quản lý đặt sân bóng nhân tạo (Sân 5 người) sử dụng ReactJS và Tailwind CSS v4.

---

## User Review Required

> [!IMPORTANT]
> **Cấu hình Tailwind CSS v4**: Trong dự án hiện tại, file `vite.config.js` chưa import plugin `@tailwindcss/vite` mặc dù đã cài đặt trong `package.json`. Tôi sẽ tiến hành cấu hình lại `vite.config.js` để Tailwind CSS v4 biên dịch chính xác các class tiện ích (utility classes).

> [!NOTE]
> **Thư viện Icon**: Tôi đề xuất cài đặt và sử dụng `lucide-react` để hiển thị các icon hiện đại, sắc nét cho Dashboard.

---

## Open Questions

> [!IMPORTANT]
> **Giá thuê sân**: Giá thuê sân mặc định sẽ là bao nhiêu cho mỗi slot 30 phút? Tôi đề xuất 150,000 VNĐ/slot (30 phút). Chúng ta có thể cấu hình thêm giá giờ cao điểm (ví dụ từ 17:00 - 20:30 là 200,000 VNĐ/slot) để giao diện thêm phần chuyên nghiệp và thực tế. Bạn có đồng ý với đề xuất này không?

---

## Proposed Changes

### 1. Cấu hình dự án & Dependencies

#### [MODIFY] [vite.config.js](file:///c:/Users/dell/OneDrive/M%C3%A1y%20t%C3%ADnh/FFM/football-field-management/vite.config.js)
- Import `@tailwindcss/vite` và thêm vào danh sách plugin để kích hoạt biên dịch Tailwind CSS v4.

#### [MODIFY] [package.json](file:///c:/Users/dell/OneDrive/M%C3%A1y%20t%C3%ADnh/FFM/football-field-management/package.json)
- Thêm `lucide-react` vào dependencies để hỗ trợ các icon.

---

### 2. Thiết kế hệ thống Style & Giao diện (CSS)

#### [MODIFY] [index.css](file:///c:/Users/dell/OneDrive/M%C3%A1y%20t%C3%ADnh/FFM/football-field-management/src/index.css)
- Thay thế toàn bộ CSS mặc định bằng `@import "tailwindcss";`.
- Thêm cấu hình cho Google Font `Outfit` hoặc `Inter` để tăng tính hiện đại và cao cấp cho giao diện.
- Định nghĩa các biến CSS cho light/dark mode để hỗ trợ chuyển đổi theme mượt mà.

#### [DELETE] [App.css](file:///c:/Users/dell/OneDrive/M%C3%A1y%20t%C3%ADnh/FFM/football-field-management/src/App.css)
- Xóa nội dung hoặc xóa hẳn file vì chúng ta sẽ sử dụng hoàn toàn Tailwind Utility classes.

---

### 3. Logic & Giao diện Dashboard (ReactJS)

#### [MODIFY] [App.jsx](file:///c:/Users/dell/OneDrive/M%C3%A1y%20t%C3%ADnh/FFM/football-field-management/src/App.jsx)
- **State Management**:
  - `theme`: 'light' | 'dark'
  - `bookings`: Danh sách các slot đã đặt (dữ liệu mock và cho phép cập nhật khi tạo mới).
  - `selection`: `{ fieldId, startSlotIndex, endSlotIndex }` (hoặc `null`) để quản lý khoảng giờ đang chọn.
  - `showModal`: `boolean` (quản lý hiển thị modal đặt sân nhanh).
  - `bookingForm`: `{ customerName, phone, deposit }` (dữ liệu nhập từ modal).
- **Mock Data**:
  - Danh sách 5 sân: Sân 5A, Sân 5B, Sân 5C, Sân 5D, Sân 5E.
  - Danh sách slot giờ: 32 slot 30-phút từ 06:00 đến 22:00 (ví dụ: Slot 0 là 06:00-06:30, Slot 31 là 21:30-22:00).
  - Một số booking mẫu (đã đặt - màu đỏ, không cho chọn đè).
- **Layout giao diện (Dashboard)**:
  - **Sidebar**: Sidebar bên trái chứa menu quản lý chuyên nghiệp.
  - **Main Dashboard Panel**:
    - **Header**: Thanh tiêu đề chứa nút chuyển đổi theme (Sáng/Tối) và thông tin tài khoản admin.
    - **Stats Cards**: 4 thẻ thống kê trực quan (Tổng số sân, Lượt đặt hôm nay, Tỷ lệ lấp đầy %, Doanh thu tạm tính).
    - **Grid Controller**: Thanh bộ lọc (Chọn ngày, Lọc loại sân, Nút reset chọn slot).
    - **Booking Grid (Bảng lịch biểu)**:
      - Cột đầu tiên (Danh sách sân) sử dụng `sticky left-0 z-20` để ghim cố định.
      - Hàng header thời gian (06:00 - 22:00) sử dụng `sticky top-0 z-30` để ghim cố định khi cuộn dọc.
      - Sử dụng CSS grid/flex kết hợp `overflow-x-auto` để đảm bảo bảng cuộn ngang mượt mà.
  - **Quick Booking Modal**:
    - Pop-up modal mờ ảo với hiệu ứng kính (glassmorphism/backdrop-blur) sang trọng.
    - Hiển thị thông tin tóm tắt: Tên sân, Khoảng giờ đã chọn, Tổng số phút.
    - Tự động tính giá dự kiến: `số slot * 150.000 VNĐ` (kèm logic tính giá giờ cao điểm nếu được phê duyệt).
    - Các trường input: Tên khách hàng, Số điện thoại, Số tiền đặt cọc.
    - Nút Lưu (lưu vào state `bookings` để hiển thị tức thời trên Grid) và nút Hủy.
  - **Detail View Tooltip/Modal**:
    - Khi click vào một ô đã đặt (màu đỏ), hiển thị tooltip/modal nhỏ cho biết chi tiết đặt sân (Tên khách hàng, SĐT, Khoảng giờ, Đặt cọc).

---

## Verification Plan

### Automated Tests
- Kiểm tra tính đúng đắn của code JSX/React bằng cách kiểm tra build:
  ```powershell
  npm run build
  ```

### Manual Verification
- Chạy ứng dụng locally (`npm run dev`) và sử dụng subagent trình duyệt để kiểm tra:
  - **Hiển thị Grid**: Cuộn dọc/ngang xem header và cột sân có sticky đúng như yêu cầu không.
  - **Logic chọn slot**: Click slot đầu, click slot cuối. Kiểm tra xem các slot ở giữa có tự động chuyển màu cam (Selecting) không.
  - **Chặn đè**: Click chọn một vùng chứa slot màu đỏ (Đã đặt) và xác minh xem hệ thống có hiển thị cảnh báo/chặn không cho chọn không.
  - **Mở Modal**: Sau khi chọn xong, kiểm tra xem modal hiển thị đúng thông tin sân, giờ, số phút và tính tiền tự động không.
  - **Tạo booking mới**: Nhập tên + SĐT + cọc, ấn lưu và kiểm tra xem các ô đó có chuyển sang màu đỏ (Booked) và lưu vào Grid không.
  - **Theme switcher**: Click chuyển đổi Light/Dark mode để xem giao diện có thay đổi màu sắc hài hòa không.
