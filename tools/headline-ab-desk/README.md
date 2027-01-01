# Phòng thử tiêu đề A/B

Lưu giả thuyết, hai tiêu đề, lượt hiển thị, lượt nhấp và quyết định cho từng thử nghiệm. Hai phương án hiển thị cạnh nhau với CTR tính từ số liệu bạn nhập.

## Cách dùng

1. Đặt tên thử nghiệm và ghi giả thuyết.
2. Nhập tiêu đề A/B và số liệu nguyên không âm; lượt nhấp không được vượt lượt hiển thị.
3. Chọn quyết định và ghi lý do. Lưu, sửa hoặc xóa thử nghiệm khi cần.
4. Xuất CSV để bàn giao, In / PDF để thảo luận, hoặc tải JSON để sao lưu. Nhập JSON thay thế danh sách hiện tại sau khi kiểm tra hợp lệ.

Khi chưa có lượt hiển thị, thẻ ghi chưa có dữ liệu. CTR là tỷ lệ quan sát; công cụ không tự kết luận ý nghĩa thống kê hay quan hệ nhân quả. CSV xử lý trường nhiều dòng và vô hiệu hóa tiền tố công thức bảng tính.

Tự lưu tại trình duyệt bằng khóa riêng, tối đa 300 thử nghiệm. Có thông báo khi trình duyệt không cho lưu. Giao diện sáng/tối, hỗ trợ điện thoại; không gửi nội dung lên máy chủ.

Demo: https://shirmtry.github.io/huytking-ideas-100/tools/headline-ab-desk/

Chạy npm run build rồi npm start tại gốc repo; mở http://127.0.0.1:4340/tools/headline-ab-desk/.

Logic: node --test tests/logic/headline-ab-desk.test.mjs.

Trình duyệt: npx playwright test headline-ab-desk.spec.mjs --output=.tmp/headline-ab-desk-results.
