# Bản đồ vòng lặp video

Soạn cặp câu mở và câu kết cho video ngắn; đọc điểm nối kết → mở, ghi chú hình ảnh hoặc động tác chuyển mạch và xuất thẻ kịch bản HTML để in.

## Cách dùng

1. Nhập tên video, câu mở đầu, câu kết thúc và ghi chú nối mạch; chọn **Lưu cặp câu**.
2. Đọc điểm nối trên thẻ. Số từ và từ lặp chỉ hỗ trợ đối chiếu từ vựng; bạn tự đánh giá nhịp kể.
3. Sửa, xóa hoặc chuyển thẻ lên/xuống để sắp bộ kịch bản.
4. Xuất thẻ HTML hoặc chọn In / PDF. Tải JSON để sao lưu; nhập JSON thay thế dữ liệu sau khi kiểm tra hợp lệ.

Dữ liệu lưu tại trình duyệt bằng khóa riêng, tối đa 300 thẻ. Khi lưu trữ bị chặn, giao diện nhắc tải bản sao. Công cụ không gửi nội dung lên máy chủ. Có giao diện sáng/tối và bố cục điện thoại.

Demo: https://shirmtry.github.io/huytking-ideas-100/tools/video-loop-planner/

Tại gốc repo, chạy npm run build rồi npm start; mở http://127.0.0.1:4340/tools/video-loop-planner/.

Logic: node --test tests/logic/video-loop-planner.test.mjs.

Trình duyệt: npx playwright test video-loop-planner.spec.mjs --output=.tmp/video-loop-planner-results.
