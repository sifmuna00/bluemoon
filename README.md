# BlueMoon - Hệ thống quản lý phí chung cư

Ứng dụng Next.js App Router, SQLite và Prisma cho Chung cư BlueMoon theo đặc tả IT3180 v1.0.

## Yêu cầu môi trường

- Node.js 20 trở lên
- npm
- SQLite (được Prisma quản lý)

## Cài đặt và chạy

```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Mở `http://localhost:3000`.

Chạy kiểm thử và bản build production:

```bash
npm test
npm run build
npm start
```

## Tài khoản demo

- Ban quản trị: `admin` / `Admin@123`
- Người thu phí: `thuphi` / `ThuPhi@123`

## Kịch bản demo A-1203

1. Đăng nhập bằng tài khoản `thuphi`.
2. Mở **Thu phí**.
3. Chọn kỳ `Tháng 10/2026` và căn hộ `A-1203`.
4. Kiểm tra: diện tích 80 m², phí dịch vụ 400.000 đ, phí quản lý 560.000 đ, tổng phải thu 960.000 đ.
5. Nhập `500.000 đ`, ngày nộp và ghi chú, sau đó xác nhận trong hộp thoại.
6. Hệ thống hiển thị số còn nợ `460.000 đ` và trạng thái **Nộp một phần**.
7. Có thể thử nộp `500.000 đ` vượt công nợ để xem lỗi `VUOT_SO_CON_NO`.
8. Đăng nhập `admin` để hủy lần nộp từ lịch sử; nhập lý do bắt buộc và xác nhận hủy.

## Kiểm thử

Vitest bao gồm:

- Thanh toán đủ 960.000 đ.
- Thanh toán một phần 500.000 đ.
- Từ chối thanh toán vượt công nợ.
- Hủy khoản nộp và hoàn công nợ.
- Chặn người thu phí hủy khoản nộp.
- Tính phí theo chiến lược diện tích.

## Cấu trúc thư mục

```text
src/app/               Giao diện App Router và API Route Handlers
src/app/api/           Lớp endpoint HTTP
src/components/        Thành phần giao diện chung
src/lib/auth.ts        Phiên đăng nhập và băm mật khẩu
src/lib/api.ts         Kiểm tra session/RBAC và phản hồi Zod
src/lib/prisma.ts      PrismaClient dùng chung
src/lib/fees/debt.ts   Tính công nợ duy nhất
src/lib/fees/strategies/
                       Strategy Pattern tính phí
prisma/schema.prisma   Mô hình cơ sở dữ liệu
prisma/seed.ts         Dữ liệu demo giả lập
tests/                 Kiểm thử Vitest
```

Ánh xạ vào báo cáo IT3180 Chương 7:

- Giao diện: `src/app/**`, `src/components/**`
- API: `src/app/api/**`
- Miền nghiệp vụ: `src/lib/**`
- Dữ liệu: `prisma/schema.prisma`, `prisma/seed.ts`

## Quy tắc triển khai

- Mật khẩu được băm bằng bcryptjs; không lưu mật khẩu thô.
- Phiên đăng nhập dùng cookie HTTP-only được ký bằng jose.
- Mọi API trừ đăng nhập đều yêu cầu session.
- Chỉ `BAN_QUAN_TRI` được hủy lần nộp và tạo/sinh kỳ thu.
- Không lưu cột công nợ; công nợ luôn được tính động.
- Các khoản nộp dùng giao dịch Prisma và kiểm tra lại công nợ trước khi ghi nhận.
- Phí gửi xe và tiện ích điện/nước/internet được đánh dấu là phạm vi v2.0; chưa triển khai trong v1.0.
