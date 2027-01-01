# Soạn bảng HTML có chú thích

Mở `index.html` qua máy chủ HTTP hoặc website Pages. Nhập dữ liệu ở biểu mẫu, bấm **Cập nhật kết quả**; các thay đổi hợp lệ có bản xem trước và tệp tải xuống.

Dữ liệu biểu mẫu được lưu trong localStorage của thiết bị. Mở **Bản sao dữ liệu** để tải/nhập JSON; **Khôi phục mẫu** đưa biểu mẫu về dữ liệu minh họa. Dữ liệu không được gửi đến server.

`core.mjs` chứa hàm xử lý thuần, kiểm tra đầu vào và `spec` biểu mẫu. Bản xem HTML nằm trong iframe sandbox; dữ liệu người dùng được escape khi dựng HTML. Công cụ mô phỏng dùng mô hình rút gọn cho học tập; mô tả trong giao diện ghi các giả định và giới hạn.

Kiểm thử: `node --test tests/logic/accessible-table-builder.test.mjs` và `npx playwright test tests/browser/accessible-table-builder.spec.mjs` (desktop và mobile). Test kiểm tra kết quả miền nghiệp vụ, trường hợp sai, sửa/lưu/khôi phục và tệp xuất.
