# Ke hoach trien khai Football Field Management

Tai lieu nay ghi lai toan bo ke hoach va cac quyet dinh da thong nhat trong qua trinh phat trien giao dien quan ly san bong. Muc tieu la giu project de tiep tuc mo rong, de noi Backend API sau nay, va tranh lap lai cac loi da gap nhu sai encoding tieng Viet, nav khong dong nhat, theme khong chuyen duoc, lint fail.

## 1. Muc tieu tong quan

- Xay dung giao dien admin cho he thong quan ly san bong nhan tao.
- Cac man hinh chinh hien co:
  - Dashboard dat san va xem lich theo khung gio.
  - Quan Ly San Bong.
  - Quan Ly Thanh Toan.
- Cac man hinh da co route va giao dien:
  - Bao Cao Doanh Thu (`/revenue`).
  - Quan Ly Khach Hang (`/customers`).
- Giu frontend hien tai dung mock/local state, nhung cau truc code phai de thay bang API Backend sau nay.

## 2. Ke hoach Dashboard ban dau

Dashboard la man hinh trung tam de quan ly dat san nhanh.

Pham vi:

- Hien thi danh sach san mac dinh.
- Hien thi lich theo khung gio tu 06:00 den 22:00, moi block 30 phut.
- Cho phep chon khoang gio tren cung mot san.
- Chan dat trung neu khoang chon da co booking.
- Hien thi modal dat san nhanh gom:
  - Ten khach hang.
  - So dien thoai.
  - Tien coc.
  - Tong tien du kien.
- Hien thi modal chi tiet khi bam vao booking da dat.
- Ho tro toast thong bao khi dat san, huy san, chon slot sai.

Quy uoc gia:

- Gio thuong: 150.000 VND / 30 phut.
- Gio cao diem: 200.000 VND / 30 phut.
- Gio cao diem hien tai: 17:00 den 20:30.

## 3. Thiet ke giao dien va dieu huong

Da thong nhat sidebar ben trai phai dong nhat giua cac trang de quan ly URL de hon.

Nav items hien tai:

- `/`: Bang Dieu Khien.
- `/field-management`: Quan Ly San Bong.
- `/payment-management`: Quan Ly Thanh Toan.
- `/revenue`: Bao Cao Doanh Thu.
- `/customers`: Quan Ly Khach Hang.

Da lam:

- Dashboard da doi sidebar tu link thu cong sang `NAV_ITEMS.map(...)` va `NavLink`.
- `FieldManagement` va `PaymentManagement` da dung cung style nav voi Dashboard.

Can luu y:

- `/revenue` va `/customers` da co giao dien rieng va da duoc them vao router.
- Hai trang nay dang dung mock/context data hien co, sau nay co the thay bang API Backend.

## 4. Xu ly tieng Viet va encoding

Da gap loi mojibake trong Dashboard, vi du text hien thanh `QuÃ¡ÂºÂ£n LÃƒÂ½...`.

Huong xu ly:

- File JSX/MD can duoc luu UTF-8.
- Khi thay text tieng Viet, khong dung cach ghi file co the lam sai encoding.
- Neu thay mojibake, can chuyen nguoc ve UTF-8 dung cach va kiem tra lai UI.

Da lam:

- Dashboard da duoc sua lai tieng Viet dung.
- `FieldManagement`, `PaymentManagement`, `Layout`, `AppContext` can tiep tuc duoc kiem tra encoding moi khi co sua text.

## 5. Light/Dark mode

Van de da gap:

- Co nut bam theme nhung bam khong doi giao dien.
- Nguyen nhan chinh: Tailwind v4 can khai bao dark variant theo class `.dark`.

Da lam:

- Them `@custom-variant dark (&:where(.dark, .dark *));` vao `src/index.css`.
- Dung `AppContext` de quan ly `isDarkMode` va `toggleDarkMode`.
- Luu theme vao `localStorage`.
- Khi load app, uu tien theme da luu; neu chua co thi theo `prefers-color-scheme`.

Ke hoach tiep theo:

- Tat ca nut theme trong cac trang phai dung chung `useApp()`.
- Khong tao state theme rieng trong tung page.

## 6. Quyet dinh ve du lieu Dashboard va Backend sau nay

Nguoi dung da thong nhat:

- Chua can gom du lieu Dashboard vao `AppContext` luc nay.
- Sau nay se lam Backend API, nen neu co sua thi chi sua theo huong de dua API vao de hon.

Huong giu code de de noi API:

- Tranh tron logic API truc tiep vao component UI.
- Khi bat dau Backend, nen tao layer rieng:
  - `src/services/fieldService.js`
  - `src/services/bookingService.js`
  - `src/services/paymentService.js`
- Dashboard sau nay co the thay local state bang data tu service/API ma khong can doi qua nhieu UI.
- Cac helper format gio, tien, tinh slot nen de rieng trong utility file.

## 7. Lint va cau truc code

Van de da review:

- `AppContext.jsx` export lan helper, hook va component lam rule `react-refresh/only-export-components` bao loi.
- Co import thua trong `App.jsx`, `Layout.jsx`, `Dashboard.jsx`.
- Co mot so class Tailwind khong ton tai:
  - `dark:hover:bg-slate-850`
  - `hover:bg-slate-150`
  - `hover:bg-slate-350`
- Co mot so ky tu whitespace la trong text tieng Viet.

Pham vi da duoc chap nhan sua:

- Sua phan Fast Refresh/lint trong `AppContext`.
- Sua class Tailwind sai.
- Don import thua.
- Khong xu ly viec dong bo data Dashboard voi context luc nay.
- Da trien khai giao dien `/revenue` va `/customers` o buoc sau.

Huong sua da/nen thuc hien:

- Tao `src/context/appUtils.js` cho helper:
  - `formatVND`
  - `getSlotRangeStr`
  - `getSlotStartTimeStr`
  - `getSlotEndTimeStr`
  - `isPeakHour`
  - `getSlotPrice`
- Tao `src/context/appContext.js` de chua `AppContext`.
- Tao `src/context/useApp.js` de chua hook `useApp`.
- Giu `src/context/AppContext.jsx` chi export component `AppProvider`.
- Cap nhat cac file import helper tu `appUtils` va hook tu `useApp`.

Trang thai gan nhat:

- `npm run lint` da chay pass sau khi tach context/hook/helper va don import.

## 8. Ke hoach cac man hinh hien co

### Dashboard

Muc tieu hien tai:

- Giu local mock data rieng theo yeu cau.
- Giu nav dong nhat voi cac trang quan ly.
- Dam bao light/dark mode dung chung context.
- Giu tieng Viet dung UTF-8.
- Sua cac class Tailwind sai.

Muc tieu sau khi co Backend:

- Lay fields/bookings tu API.
- Tao booking qua API.
- Huy booking qua API.
- Dong bo booking voi trang Payment Management qua API thay vi state frontend.

### Field Management

Muc tieu hien tai:

- Quan ly danh sach san trong mock/context.
- Them, sua, xoa san.
- Loc theo trang thai.
- Hien gia gio thuong/gio vang.

Muc tieu sau khi co Backend:

- Lay danh sach san tu API.
- Tao/sua/xoa san qua API.
- Neu san co booking thi Backend quyet dinh co cho xoa hay khong.

### Payment Management

Muc tieu hien tai:

- Hien danh sach booking va trang thai thanh toan.
- Loc theo trang thai, ngay, san.
- Sap xep theo gio.
- Danh dau da thanh toan.

Muc tieu sau khi co Backend:

- Lay danh sach booking/payment tu API.
- Cap nhat trang thai thanh toan qua API.
- Co the tach payment status thanh entity rieng neu Backend can.

## 9. Routes revenue va customers

### Bao Cao Doanh Thu (`/revenue`)

Da trien khai giao dien `src/pages/RevenueReport.jsx`.

Da lam:

- Them route `/revenue` vao `src/main.jsx`.
- Dung data `bookings` va `fields` tu `AppContext`.
- Them bo loc theo trang thai thanh toan: tat ca, da thanh toan, da coc, chua thanh toan.
- Them 4 the thong ke: tong doanh thu, da thu, con phai thu, ty le lap day.
- Them bieu do duong SVG cho xu huong doanh thu theo ngay.
- Them bieu do thanh cho doanh thu theo san.
- Them bang chi tiet doanh thu de doi soat tung booking.
- Them bo chon ky bao cao theo thang, nam, tat ca thoi gian.
- Them form nhap chi phi gom ten phi, so tien va ngay ghi nhan.
- Them danh sach chi phi trong ky va nut xoa chi phi nhap sai.
- Them bao cao loi/lo theo ky dang chon: doanh thu, chi phi, ket qua, bien loi nhuan.

Ghi chu ky thuat:

- Chua cai them thu vien chart, bieu do duoc ve bang SVG/CSS noi bo de giu project nhe.
- Sau nay khi co Backend, trang nay co the lay data tu API booking/payment/report thay vi doc truc tiep tu context.
- Chi phi hien dang luu local state tren trang; khi co Backend nen tach thanh expense API rieng.

### Quan Ly Khach Hang (`/customers`)

Da trien khai giao dien `src/pages/CustomerManagement.jsx`.

Da lam:

- Them route `/customers` vao `src/main.jsx`.
- Gom khach hang theo so dien thoai tu danh sach booking.
- Them tim kiem theo ten hoac SDT.
- Them bo loc phan hang: tat ca, VIP, than thiet, moi.
- Them 4 the thong ke: tong khach hang, tong gia tri, khach VIP, ty le quay lai.
- Them bang danh sach khach hang sap xep theo tong chi tieu.
- Them panel chi tiet khach hang gom thong tin lien he, tong dat, so don da tra du, tong chi tieu va lich su dat gan day.
- Them chuc nang chinh tay phan hang khach hang trong panel chi tiet.
- Them tuy chon quay lai phan hang tu dong theo booking/tong chi tieu.

Ghi chu ky thuat:

- Chua co entity customer rieng, UI hien tai suy ra customer tu booking.
- Khi co Backend, nen tao endpoint customer rieng de bo sung email, ghi chu, lich su va nhom khach hang.
- Phan hang chinh tay hien dang luu local state tren trang; khi co Backend nen luu vao customer profile.

## 10. Verification plan

Moi lan sua code nen chay:

```powershell
npm run lint
```

```powershell
node .\node_modules\vite\bin\vite.js build
```

Ghi chu:

- `npm run build` co the bi loi quyen trong moi truong OneDrive/sandbox.
- Neu `npm run build` loi do quyen truy cap path, co the goi Vite truc tiep bang lenh `node .\node_modules\vite\bin\vite.js build`.

Can test thu cong:

- Bam nut Light/Dark o tung trang.
- Chuyen nav giua Dashboard, Field Management, Payment Management.
- Tao booking tren Dashboard.
- Mo chi tiet booking va huy booking.
- Them/sua/xoa san o Field Management.
- Loc va cap nhat thanh toan o Payment Management.
- Kiem tra tieng Viet tren UI khong bi mojibake.

## 11. Nguyen tac code tiep theo

- Khong ghi file bang cach lam hong UTF-8.
- Khong sua dong bo data Dashboard vao context cho den khi chuan bi API.
- Khi them API, tao service layer rieng truoc khi gan vao UI.
- Dung `NavLink` cho menu co URL.
- Dung helper chung cho format tien/gio.
- Sau moi dot sua nen dam bao `lint` va `build` pass.
