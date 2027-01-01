# Thẻ phỏng vấn · HUYTKING

Soạn câu hỏi thành ba vòng **Mở đầu**, **Đào sâu**, **Khép lại**. Mỗi thẻ có câu hỏi chính và ô câu hỏi tiếp nối / ghi chú. In bộ thẻ mang theo buổi phỏng vấn, với các dòng trống để ghi tay.

- Đặt tên dự án, người được phỏng vấn và mục tiêu cuộc trò chuyện.
- Thêm, sửa, xóa có xác nhận; đổi vòng trong biểu mẫu sửa. Nút ↑ ↓ đổi thứ tự trong từng vòng và giữ vị trí bàn phím sau khi thao tác.
- Tự lưu ngay khi nhập thông tin dự án hợp lệ. Nếu lưu trữ bị chặn hoặc hết dung lượng, vẫn soạn được trong phiên; ứng dụng cảnh báo sao lưu JSON và yêu cầu trình duyệt cảnh báo trước khi rời trang.
- Sao lưu / mở JSON có kiểm tra định dạng, phiên bản, độ dài, mã trùng và giới hạn dung lượng. Mở tệp và tạo dự án mới đều cần xác nhận trước khi thay bản nháp.
- In / Lưu PDF qua hộp thoại in của trình duyệt. Bản in giữ ghi chú đã soạn và thêm ba dòng trống trên mỗi thẻ.

Không cần tài khoản, không gửi nội dung phỏng vấn lên máy chủ, không có dependency lúc chạy. Một bản nháp cho mỗi trình duyệt; không đồng bộ thiết bị. Dùng JSON để sao lưu và chuyển máy. Dữ liệu trình duyệt có thể mất khi xóa dữ liệu website hoặc kết thúc phiên riêng tư. Nếu bản nháp hỏng hoặc đã thay đổi ở tab khác, ứng dụng khóa ghi trong phiên hiện tại để giữ nguyên dữ liệu đó. Bạn vẫn có thể soạn và xuất JSON; cần sao lưu trước khi đóng trang. Tệp đang đọc bị bỏ qua nếu bạn chỉnh sửa dự án, chọn một tệp khác hoặc đang có hộp xác nhận mở.

## Chạy và kiểm tra

Cần Node.js 22 trở lên, không cần cài dependency để chạy unit test / build. Tại thư mục này:

    npm test
    npm run build
    npm start

Mở http://127.0.0.1:4356. Máy chủ chỉ phục vụ thư mục dist trên localhost. Có thể dùng biến PORT để đổi cổng.

Kiểm tra trình duyệt nằm tại tests/browser/interview.spec.mjs của repo tổng hợp. Tại thư mục gốc repo, chạy npm ci, npm run build và npx playwright test interview.spec.mjs. Cần có Chromium do Playwright cung cấp. Các bài kiểm tra chạy cả desktop và mobile, gồm CRUD, đổi nhóm/thứ tự, tên tự lưu trước khi blur, JSON, hủy thao tác, in/PDF, lưu trữ bị chặn, bản nháp hỏng và độ rộng 320px.

## Giới hạn dữ liệu

Mỗi dự án tối đa 200 thẻ, tên và người được phỏng vấn tối đa 120 ký tự, mục tiêu tối đa 500 ký tự, mỗi câu hỏi / ghi chú tối đa 1.000 ký tự. JSON tối đa 2 MiB, có format huytking-interview và version 1. Bản in có thể trải dài nhiều trang nếu nội dung thẻ dài. Trình duyệt có quyền quyết định hiển thị hộp cảnh báo rời trang; luôn giữ bản JSON nếu cần đảm bảo lưu trữ lâu dài.

Giao diện và bốn câu hỏi mẫu là nội dung gốc. Mã nguồn theo giấy phép MIT của repo tổng hợp.
