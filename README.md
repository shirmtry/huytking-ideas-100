# 100 hướng mới · HUYTKING

Một sổ ý tưởng có thể dùng ngay: **100 ý tưởng công cụ mới trong 10 nhóm**, mỗi ý tưởng có phạm vi bản đầu, quy mô ước tính và tên repo dự kiến. Tìm kiếm tiếng Việt không dấu, lọc nhóm, lưu ý tưởng trên thiết bị và xuất CSV của đúng danh sách đang xem.

**Website:** https://shirmtry.github.io/huytking-ideas-100/

**Danh sách đọc trên GitHub:** [IDEAS.md](IDEAS.md)

Đợt triển khai đầu: **3/100 ý tưởng mới đã hoàn thành, 97 mục còn trong hàng chờ**. Mục “Đã xong” có thêm 7 công cụ đã xuất bản từ trước, tổng cộng 10 link công cụ đã được xác minh. Toàn bộ 100 brief vẫn nằm trong IDEAS.md để tra cứu.

## Theo dõi tiến độ

“Hàng chờ” tự loại các mục đã được xác minh xuất bản. “Đã xong” giữ link repo public và website, cùng commit, thời điểm kiểm tra và kết quả CI trong [data/completed.json](data/completed.json). Danh sách này gồm các công cụ từ đợt trước và công cụ mới của đợt 100 ý tưởng; các công cụ cũ không tính vào 100 ý tưởng mới.

Ba công cụ được chọn triển khai đầu tiên:

| Công cụ | Repo | Website |
| --- | --- | --- |
| Bàn phụ đề SRT / VTT | [huytking-subtitle-studio](https://github.com/shirmtry/huytking-subtitle-studio) | [Mở công cụ](https://shirmtry.github.io/huytking-subtitle-studio/) |
| Bảng cảnh quay | [huytking-shot-planner](https://github.com/shirmtry/huytking-shot-planner) | [Mở công cụ](https://shirmtry.github.io/huytking-shot-planner/) |
| Tạo link chiến dịch UTM | [tools/utm](tools/utm) | [Mở công cụ](https://shirmtry.github.io/huytking-ideas-100/tools/utm/) |

Link được gắn nhãn hoàn thành trên bảng sau khi kiểm tra **repo public, CI và Pages deployment cùng thành công ở HEAD, website HTTP 200**. Các kiểm tra phản ánh thời điểm ghi trong dữ liệu; website không giám sát trạng thái liên tục. Unit và browser test của từng công cụ nằm cùng mã nguồn.

GitHub giới hạn tạo repo sau các dự án đầu tiên của đợt này. Vì vậy UTM Builder được phát hành đầy đủ trong tools/utm của repo public này, với bản chạy tại /tools/utm/. CI chung chạy cả 17 bài kiểm tra lõi UTM và các luồng trình duyệt của công cụ. Bản nguồn độc lập ban đầu có commit d1a4688c5d365a438dbe61369ae7c43637f6280e; bản tích hợp đổi liên kết mã nguồn để trỏ đúng vị trí phát hành.

## 100 ý tưởng này khác gì danh sách cũ?

Ý tưởng được tự biên soạn theo nhu cầu cụ thể. [data/exclusions.json](data/exclusions.json) ghi tên 87 chủ đề cũ trong github-100 và các repo public có trước đợt này để tránh lặp lại tên; phạm vi từng ý tưởng cũng được đối chiếu thủ công. Đây là danh sách đề xuất mới cho bộ dự án này, không phải tuyên bố chưa từng có sản phẩm tương tự trên thế giới.

Bảy công cụ đã xuất bản từ trước được chuyển vào mục hoàn thành. Bốn khung Open Lab cũ (ZIP, Focus Desk, Regex và Flashcards) vẫn giữ tại thư mục gốc của đợt trước; chúng chưa được đánh dấu hoàn thành hoặc tính vào 100 ý tưởng mới.

## Chạy và kiểm tra

Node.js 24, PowerShell:

    npm ci
    npm test
    npm run build
    npx playwright install chromium
    npm run test:e2e
    npm start

Mở http://127.0.0.1:4340. Bản chạy tĩnh nằm ở dist/. Website không có thư viện chạy kèm, CDN hoặc tài khoản bắt buộc. Playwright chỉ dùng trong kiểm thử.

## Cập nhật hàng chờ

1. Sửa phạm vi ý tưởng trong data/ideas.mjs, giữ đủ 100 ID và slug duy nhất.
2. Sau khi công cụ đã xuất bản, chạy lệnh dưới đây với slug tương ứng. Script chỉ ghi mục hoàn thành nếu repo public, CI và bản deploy Pages khớp HEAD đều thành công, website trả HTTP 200. UTM dùng repo chứa bộ sưu tập; metadata ghi snapshot đã kiểm tra trước commit cập nhật tiến độ tiếp theo.

       node scripts/verify-releases.mjs huytking-subtitle-studio

3. Chạy npm test, npm run build và npm run test:e2e. Build cập nhật IDEAS.md và dữ liệu JSON dùng trên website.
4. Commit các thay đổi có ý nghĩa rồi push. GitHub Actions kiểm thử trước khi triển khai Pages.

Tiến độ chia sẻ qua commit; dấu lưu ý tưởng thuộc trình duyệt của mỗi người. Khi localStorage không khả dụng, dấu lưu chỉ tồn tại trong phiên và giao diện thông báo rõ. Xuất CSV bảo toàn dấu tiếng Việt, dấu xuống dòng và vô hiệu tiền tố công thức bảng tính thông dụng.

Nguồn dữ liệu nằm trong Git, không có dịch vụ đồng bộ nhiều người hoặc cơ chế cập nhật tiến độ từ trình duyệt. Quy mô Nhỏ / Vừa / Lớn là ước tính để chọn việc, chưa phải cam kết thời gian. Kiểm tra HTTP và CI xác nhận việc xuất bản; không thay thế kiểm thử đầy đủ của từng ứng dụng.

MIT · HUYTKING · 01/01/2027
