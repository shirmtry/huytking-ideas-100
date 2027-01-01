# Bản mô tả landing page

Tạo brief bàn giao từ đối tượng, vấn đề, giải pháp, bằng chứng và lời kêu gọi hành động; xuất tài liệu HTML đọc độc lập hoặc in PDF.

## Cách dùng

1. Điền tên dự án và các phần nội dung. URL hành động là tùy chọn, chỉ nhận HTTP/HTTPS không chứa thông tin đăng nhập.
2. Chọn **Lưu brief** để cập nhật bản xem trước và dữ liệu trên trình duyệt.
3. Xuất brief HTML hoặc In / PDF. Mã HTML do người dùng nhập được giữ dưới dạng văn bản.
4. Tải JSON để giữ bản sao; nhập JSON để chuyển brief giữa thiết bị. Nhập thành công thay thế brief hiện tại.

Các thay đổi chưa bấm Lưu brief chưa được lưu. Khi trình duyệt chặn lưu trữ, giao diện nhắc tải JSON. Công cụ không gửi nội dung lên máy chủ; hỗ trợ điện thoại và giao diện sáng/tối.

Demo: https://shirmtry.github.io/huytking-ideas-100/tools/landing-brief-builder/

Chạy npm run build rồi npm start tại gốc repo; mở http://127.0.0.1:4340/tools/landing-brief-builder/.

Logic: node --test tests/logic/landing-brief-builder.test.mjs.

Trình duyệt: npx playwright test landing-brief-builder.spec.mjs --output=.tmp/landing-brief-builder-results.
