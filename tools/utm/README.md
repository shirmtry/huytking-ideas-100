# Gắn Link · Huytking UTM Builder

Công cụ tiếng Việt tạo URL theo dõi chiến dịch, chạy hoàn toàn trong trình duyệt. Giao diện responsive, không cần tài khoản hay API key. Mã nguồn gốc theo giấy phép MIT; không dùng thư viện runtime.

- Website: https://shirmtry.github.io/huytking-ideas-100/tools/utm/
- Mã nguồn: https://github.com/shirmtry/huytking-ideas-100/tree/main/tools/utm

Bản phát hành ngày 2027-01-01 được tích hợp vào repo public huytking-ideas-100 do giới hạn tạo repo của GitHub. CI chung chạy kiểm thử lõi và luồng trình duyệt trước khi deploy. Dữ liệu xác minh thời điểm phát hành nằm ở data/completed.json của repo gốc.

## Tính năng

- Tạo tối đa **100 URL mỗi lần** với cùng bộ thông số chiến dịch.
- Bắt buộc source, medium, campaign; hỗ trợ term và content tùy chọn. Tự mã hóa Unicode và ký tự đặc biệt.
- Thay thế các UTM tương ứng có sẵn; giữ ý nghĩa các query khác, query trùng tên và phần fragment #. Để trống term/content sẽ xóa giá trị cũ của hai thông số đó.
- Chỉ nhận HTTP/HTTPS; từ chối URL thiếu scheme, URL chứa thông tin đăng nhập, ký tự điều khiển và giá trị vượt giới hạn. Báo chính xác dòng lỗi; không tạo một phần danh sách.
- Copy từng link hoặc cả bộ; có hộp copy thủ công nếu trình duyệt chặn clipboard. Thay đổi biểu mẫu sẽ khóa thao tác với kết quả cũ cho đến khi tạo lại.
- Lưu tối đa **500 link** bằng localStorage, chống lưu trùng URL, tìm kiếm, xóa và hoàn tác lần xóa gần nhất. Các tab cùng trình duyệt cập nhật thư viện khi có thay đổi; thao tác trên dữ liệu cũ được dừng để tránh ghi đè link từ tab khác.
- Sao lưu và nhập **JSON version 1**: kiểm tra cấu trúc, URL, thông số, ID, ngày và giới hạn trước khi gộp. Bỏ qua URL đã có; không xóa dữ liệu hiện tại khi nhập.
- Xuất CSV kết quả hoặc cả thư viện, UTF-8 BOM và CRLF. Giá trị có dấu phẩy/ngoặc kép được escape; ô bắt đầu bằng ký tự công thức được thêm dấu nháy đơn để giảm rủi ro khi mở bằng bảng tính.
- Nhãn biểu mẫu, trạng thái đọc màn hình, bàn phím, chế độ giảm chuyển động, giao diện di động. Không chèn nội dung người dùng bằng HTML.

## Chạy tại máy

Cần Node.js 22 trở lên. Không có dependency; npm ci chỉ xác nhận package lock.

~~~sh
npm ci --ignore-scripts
npm test
npm run build
npm start
~~~

Mở http://127.0.0.1:4338. Có thể đổi cổng bằng node scripts/serve.mjs 4348. Script chỉ phục vụ bản build trong dist trên loopback. Không mở trực tiếp index.html bằng file:// vì ES modules và lưu trữ cần HTTP.

## Kiểm tra

npm test chạy 18 bài kiểm tra bằng node:test: query trùng tên, Unicode, ký tự phân cách, hash, thay UTM cũ, giao thức và credentials, trường bắt buộc, giới hạn batch, round trip JSON, nhập JSON có UTF-8 BOM, nhập nguyên tử, gộp/deduplicate, ID collision, giới hạn thư viện và CSV/formula. Kiểm tra trình duyệt bổ sung bao gồm đồng bộ thư viện qua hai tab.

GitHub Actions chạy npm ci, test, build và deploy GitHub Pages khi push main. Bật Pages với Source = GitHub Actions. Pull request chỉ test/build.

Kiểm tra trình duyệt bổ sung nằm ở tests/browser-smoke.mjs. Cần Playwright và Chromium trong môi trường phát triển; chúng không nằm trong dependency của ứng dụng. Chạy máy chủ trước rồi dùng node tests/browser-smoke.mjs. Nếu tái sử dụng Playwright từ thư mục khác, đặt biến PLAYWRIGHT_MODULE thành file URL đến index.mjs của gói. Có thể truyền URL cần kiểm tra làm đối số đầu tiên. Script tạo ảnh trong artifacts, kiểm tra lưu/khôi phục, nhập JSON lỗi và dữ liệu HTML, CSV, clipboard dự phòng, khóa kết quả cũ, cùng bố cục 390px và 320px.

## Dữ liệu và giới hạn

- Không có backend, telemetry, link shortener hay bộ đếm click. Công cụ chỉ tạo URL; muốn có báo cáo cần cấu hình công cụ phân tích trên website đích.
- Các URL được xử lý tại chỗ; CSP chặn kết nối từ mã ứng dụng. Mở mã nguồn GitHub vẫn là điều hướng ra website khác. Không đặt dữ liệu cá nhân hoặc thông tin bí mật vào UTM.
- localStorage gắn với trình duyệt và origin, không đồng bộ, có thể mất khi xóa dữ liệu hoặc ở chế độ riêng tư. Xuất JSON trước khi chuyển máy. Nhập JSON tối đa 10 MB; mỗi tham số tối đa 240 ký tự, URL tối đa 16.000 ký tự.
- URL API chuẩn hóa cách mã hóa query khi ghi thông số; ví dụ khoảng trắng có thể đổi từ %20 sang +. Ý nghĩa query được giữ nhưng chuỗi ký tự có thể thay đổi. Không dùng cho URL ký số cần giữ nguyên byte.
- UTM phân biệt hoa/thường và công cụ không tự chuyển chữ. Chuẩn hóa cách đặt tên trong nhóm của bạn.
- Không tự kiểm tra website đích còn hoạt động; không gửi request đến URL đã nhập.
- Bản sao JSON có dạng {"version":1,"links":[{"id":"...","name":"...","url":"https://...?...","createdAt":"2027-01-01T00:00:00.000Z"}]}. Nhập CSV chưa được hỗ trợ.

## Cấu trúc

- src/core.mjs: URL, batch, schema thư viện, import/export, CSV.
- src/app.mjs: giao diện DOM, clipboard, localStorage và download.
- tests/core.test.mjs: bài kiểm tra tính đúng đắn của dữ liệu.
- scripts/: build tĩnh và máy chủ phát triển nhỏ.

Copyright © 2027 Huytking · MIT.
