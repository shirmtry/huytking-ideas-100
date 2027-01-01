# Máy nhắc lời · HUYTKING

Soạn kịch bản, điều chỉnh tốc độ 5–200 pixel/giây, cỡ chữ, giãn dòng và đảo gương. Khung đọc hỗ trợ chuột, cảm ứng, phím cách, mũi tên và toàn màn hình; trình duyệt thiếu Fullscreen API vẫn có chế độ trình chiếu trong cửa sổ. Tự dừng khi rời thẻ trình duyệt.

Khi chọn khung đọc, PageUp/PageDown chuyển nhanh trong kịch bản; Home/End về đầu/cuối. Escape thoát trình chiếu kể cả khi đang chọn một nút hoặc thanh thiết lập. Chế độ trình chiếu giữ phím Tab trong bàn đọc và trả lại vị trí chọn trước đó khi thoát.

Kịch bản và thiết lập tự lưu tại thiết bị. Có nhập TXT/JSON, tải TXT, sao lưu JSON, xác nhận trước khi thay nội dung và thông báo khi trình duyệt chặn lưu trữ. Không có dịch vụ xử lý hoặc tài khoản. Đếm “từ” bằng các cụm cách nhau bởi khoảng trắng. Tốc độ là pixel/giây, không phải ước lượng thời lượng giọng nói.

Chạy từ thư mục gốc repo: `npm run build`, `npm start`, mở `/tools/teleprompter/`. Kiểm tra bằng `npm test` và `npm run test:e2e`. Nội dung tối đa 200.000 ký tự; tệp nhập tối đa 2 MB. Dùng bản sao JSON để chuyển máy hoặc giữ nhiều kịch bản.
