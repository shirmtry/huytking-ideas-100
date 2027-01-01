# Đủ Cảnh · Huytking B-roll checklist

Sổ tay tiếng Việt cho buổi quay: viết cảnh minh họa, gom theo địa điểm và đánh dấu cảnh đã quay. Chạy tại trình duyệt, không có tài khoản, API hay thư viện runtime. Mã nguồn MIT.

- Website: https://shirmtry.github.io/huytking-ideas-100/tools/broll/
- Mã nguồn: https://github.com/shirmtry/huytking-ideas-100/tree/main/tools/broll

## Làm việc với dự án

1. Ghi tên dự án và chủ đề muốn kể. Thêm các cảnh của bạn với địa điểm, trạng thái và ghi chú quay. Dự án mẫu minh họa một buổi quay ở quán cà phê.
2. Đánh dấu ô vuông khi đã quay. Dùng **Sửa** để cập nhật nội dung hoặc chuyển sang **Bỏ qua**. Xóa cảnh có hoàn tác lần gần nhất. Mũi tên đổi thứ tự trong toàn dự án.
3. Tìm không dấu, lọc địa điểm hoặc trạng thái, bật/tắt gom nhóm địa điểm. Bộ lọc chỉ thay đổi danh sách đang xem.
4. **In danh sách** và **Xuất CSV** dùng các cảnh đang hiển thị, theo đúng thứ tự nhóm trên màn hình. Bản in có ô đánh dấu, địa điểm, trạng thái và ghi chú. CSV dùng UTF-8 BOM, giữ tiếng Việt và vô hiệu hóa tiền tố công thức bảng tính.
5. **Sao lưu JSON** giữ toàn bộ dự án, không phụ thuộc bộ lọc. **Nhập JSON** kiểm tra toàn bộ tệp rồi thay dự án hiện tại sau xác nhận. Đây là nhập bản sao dự án, không gộp nhiều dự án.

## Lưu trữ và giới hạn

Dự án tự lưu trên trình duyệt này. Khi lưu trữ bị chặn hoặc đầy, bạn vẫn chỉnh sửa, in và tải JSON/CSV trong phiên. Nếu bản lưu hỏng, nó được giữ nguyên và dữ liệu mới chỉ tồn tại trong phiên; nhập bản sao hợp lệ hoặc tạo dự án mới để thay bản lưu đó. Hai tab cùng mở sẽ phát hiện bản lưu thay đổi và dừng ghi đè; hãy sao lưu JSON của phiên rồi tải lại để nhận bản đã lưu. Không có đồng bộ qua máy khác.

Tối đa 1.000 cảnh; cảnh 240 ký tự, địa điểm và tên dự án 120 ký tự, ghi chú và chủ đề 2.000 ký tự. Nhập JSON dưới 5 MB, version 1, ID duy nhất và trạng thái planned, filmed, skipped. Nội dung người dùng luôn được đưa vào DOM dưới dạng văn bản.

## Chạy và kiểm tra

Cần Node.js 22 trở lên; không phải cài dependency để chạy unit test hoặc build.

~~~sh
npm test
npm run build
npm start
~~~

Mở http://127.0.0.1:4349. Có thể chọn cổng với node scripts/serve.mjs 4350. Build tạo website tĩnh trong dist/; repo cha tích hợp ở /tools/broll/.

tests/core.test.mjs kiểm tra schema, giới hạn, nhập nguyên tử, JSON/BOM, tìm kiếm tiếng Việt, lọc/gom nhóm, sắp xếp và CSV. tests/browser-smoke.mjs dùng Playwright/Chromium từ môi trường phát triển, kiểm tra luồng tạo/sửa/quay/xóa/hoàn tác, lọc, xuất/nhập, khôi phục, chế độ lưu tạm và bố cục di động. Chạy sau khi bật máy chủ: node tests/browser-smoke.mjs http://127.0.0.1:4349/. Playwright chỉ dùng cho kiểm thử.
