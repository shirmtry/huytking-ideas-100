# HUYTKING · Từ ý tưởng đến công cụ dùng được

Một bàn làm việc cho người làm nội dung: sửa phụ đề, lên cảnh quay, đọc kịch bản trước ống kính, theo dõi B-roll, chuẩn bị phỏng vấn và bàn giao link chiến dịch. Mở trình duyệt là làm được; không cần tài khoản.

**[Mở bàn công cụ và bảng 100 ý tưởng](https://shirmtry.github.io/huytking-ideas-100/)**

| Công cụ | Công việc | Bản chạy | Mã nguồn |
| --- | --- | --- | --- |
| Phụ đề SRT / VTT | Sửa lời, chỉnh và dịch mốc giờ, hoàn tác / làm lại, xuất SRT hoặc VTT | [Mở phụ đề](https://shirmtry.github.io/huytking-subtitle-studio/) | [Repo](https://github.com/shirmtry/huytking-subtitle-studio) |
| Bảng cảnh quay | Ghi cỡ cảnh, địa điểm, đạo cụ, thời lượng; sắp xếp và in shot list | [Mở cảnh quay](https://shirmtry.github.io/huytking-shot-planner/) | [Repo](https://github.com/shirmtry/huytking-shot-planner) |
| Máy nhắc lời | Cuộn kịch bản, chỉnh tốc độ, đảo gương và trình chiếu | [Mở nhắc lời](https://shirmtry.github.io/huytking-ideas-100/tools/teleprompter/) | [Code](tools/teleprompter) |
| Danh sách B-roll | Gom cảnh minh họa theo địa điểm, đánh dấu đã quay và xuất danh sách | [Mở B-roll](https://shirmtry.github.io/huytking-ideas-100/tools/broll/) | [Code](tools/broll) |
| Thẻ phỏng vấn | Chia câu hỏi theo vòng, ghi câu hỏi tiếp nối và in thẻ | [Mở phỏng vấn](https://shirmtry.github.io/huytking-ideas-100/tools/interview/) | [Code](tools/interview) |
| Link chiến dịch UTM | Giữ query/hash, tạo link theo lô, lưu thư viện và xuất CSV | [Mở UTM](https://shirmtry.github.io/huytking-ideas-100/tools/utm/) | [Code](tools/utm) |

## Làm việc và giữ dữ liệu

Nội dung được xử lý tại trình duyệt, có bản sao JSON để chuyển thiết bị. Tự lưu phụ thuộc quyền lưu trữ của trình duyệt; khi không lưu được, giao diện thông báo để bạn tải bản sao trước khi đóng trang. Các công cụ dùng chung repo lưu bằng khóa riêng. Không có đồng bộ tài khoản giữa các máy.

Máy nhắc lời có chế độ trình chiếu trong cửa sổ khi trình duyệt không cho toàn màn hình; tốc độ tính bằng pixel/giây. B-roll và thẻ phỏng vấn có bố cục in riêng; dùng In để in giấy hoặc lưu PDF. Mẫu đi kèm là nội dung minh họa tự biên soạn.

## Bảng 100 ý tưởng

[IDEAS.md](IDEAS.md) giữ đủ 100 brief trong 10 nhóm. Bảng web hỗ trợ tìm tiếng Việt không dấu, lọc nhóm, lưu ý tưởng trên thiết bị, xuất CSV của danh sách đang xem và giữ bộ lọc trong địa chỉ trang. Khi clipboard bị chặn, brief vẫn mở ra để chọn và sao chép thủ công.

Hàng chờ loại những ý tưởng có bản phát hành đã được xác minh. Tab “Đã xong” gồm công cụ mới và bảy công cụ từ đợt trước; tiến độ đợt 100 ý tưởng được đếm riêng. [data/completed.json](data/completed.json) ghi commit, CI, deployment Pages và thời điểm kiểm tra HTTP. Đây là kết quả ở thời điểm xác minh, không phải giám sát liên tục.

[data/exclusions.json](data/exclusions.json) ghi danh sách dự án cũ được đối chiếu để tránh lặp tên. Các khung ZIP, Focus Desk, Regex và Flashcards của Open Lab trước chưa được gắn nhãn hoàn thành. Nhỏ / Vừa / Lớn là ước tính cho phạm vi bản đầu.

## Chạy tại máy

Cần Node.js 24. Từ thư mục gốc repo:

```powershell
npm ci
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm start
```

Mở `http://127.0.0.1:4340`. Bản tĩnh tại `dist/` gồm dashboard và bốn công cụ trong `tools/`. Giao diện không cần CDN hay thư viện runtime. Playwright chỉ dùng khi kiểm thử.

CI kiểm tra dữ liệu, logic từng công cụ, build và các luồng trình duyệt trên máy tính / điện thoại trước khi triển khai Pages. Repo phụ đề và cảnh quay có CI riêng.

## Cập nhật tiến độ

1. Sửa `data/ideas.mjs`, giữ 100 ID và slug duy nhất.
2. Công cụ tích hợp cần có vị trí trong `integratedTools` ở `src/model.mjs`, cùng thư mục có `scripts/build.mjs` và kiểm thử.
3. Kiểm thử, commit và push mã nguồn. Sau khi CI và Pages thành công tại commit đó, xác minh các slug:

   ```powershell
   node scripts/verify-releases.mjs teleprompter-desk broll-checklist interview-cue-cards huytking-utm-builder
   ```

4. Chạy lại test, build để cập nhật `IDEAS.md`, rồi commit/push bản ghi tiến độ. Script chỉ ghi hoàn thành nếu repo public, CI thành công tại HEAD, deployment khớp commit và website trả HTTP 200. Công cụ chung repo ghi commit đã kiểm tra trước commit cập nhật dữ liệu tiếp theo.

MIT · HUYTKING
