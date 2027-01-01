# Lịch ra mắt sản phẩm

Lập mốc công việc trước, trong và sau ngày ra mắt. Đổi ngày ra mắt để dịch cả lịch trong khi giữ khoảng cách ngày của từng mốc; xuất lịch ICS hoặc in PDF.

## Cách dùng

1. Đặt tên đợt ra mắt và ngày; chọn **Cập nhật ngày ra mắt**.
2. Thêm tên mốc, số ngày tương đối, người phụ trách và ghi chú. Số âm là trước ngày ra mắt, 0 là trong ngày, số dương là sau ngày ra mắt.
3. Danh sách tự sắp theo ngày. Sửa hoặc xóa mốc khi cần. Khi đổi ngày chính, các ngày công việc được tính lại.
4. Xuất ICS để nhập vào ứng dụng lịch hoặc chọn In / PDF. Tải JSON để sao lưu; nhập JSON thay thế lịch sau khi kiểm tra hợp lệ.

Mốc dùng ngày trọn ngày, tính cộng ngày theo UTC để tránh lệch khi đổi múi giờ. ICS có UID ổn định cho từng mốc, ngày kết thúc loại trừ và xử lý ký tự đặc biệt, xuống dòng, Unicode. Nhập cùng tệp nhiều lần có thể được ứng dụng lịch đích xử lý khác nhau.

Tối đa 300 mốc, khoảng cách từ -3650 đến 3650 ngày. Dữ liệu tự lưu trên trình duyệt bằng khóa riêng; giao diện nhắc tải JSON nếu lưu trữ bị chặn. Có sáng/tối, bố cục điện thoại; không gửi nội dung lên máy chủ.

Demo: https://shirmtry.github.io/huytking-ideas-100/tools/launch-calendar/

Chạy npm run build rồi npm start tại gốc repo; mở http://127.0.0.1:4340/tools/launch-calendar/.

Logic: node --test tests/logic/launch-calendar.test.mjs.

Trình duyệt: npx playwright test launch-calendar.spec.mjs --output=.tmp/launch-calendar-results.
