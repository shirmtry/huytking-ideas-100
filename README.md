# HUYTKING · Từ ý tưởng đến công cụ dùng được

<!-- progress:start -->
**18/100 done · 82 còn lại.** Chỉ tính 100 brief trong đợt này.

[Backlog và batch triển khai](docs/backlog.md) · [Bằng chứng phát hành](data/completed.json)

| ID | Công cụ đã xác minh | Bản chạy |
| --- | --- | --- |
| IDEA-001 | Bàn phụ đề SRT / VTT | [Mở công cụ](https://shirmtry.github.io/huytking-subtitle-studio/) |
| IDEA-002 | Bảng cảnh quay | [Mở công cụ](https://shirmtry.github.io/huytking-shot-planner/) |
| IDEA-003 | Máy nhắc lời trong trình duyệt | [Mở công cụ](https://shirmtry.github.io/huytking-ideas-100/tools/teleprompter/) |
| IDEA-004 | Sổ nối cảnh | [Mở công cụ](https://shirmtry.github.io/huytking-ideas-100/tools/continuity-notebook/) |
| IDEA-005 | Danh sách B-roll | [Mở công cụ](https://shirmtry.github.io/huytking-ideas-100/tools/broll/) |
| IDEA-006 | Thẻ phỏng vấn | [Mở công cụ](https://shirmtry.github.io/huytking-ideas-100/tools/interview/) |
| IDEA-007 | Bản nhịp câu chuyện | [Mở công cụ](https://shirmtry.github.io/huytking-ideas-100/tools/story-beat-board/) |
| IDEA-008 | Nhật ký take quay | [Mở công cụ](https://shirmtry.github.io/huytking-ideas-100/tools/take-logbook/) |
| IDEA-009 | Kế hoạch quay theo địa điểm | [Mở công cụ](https://shirmtry.github.io/huytking-ideas-100/tools/location-call-sheet/) |
| IDEA-010 | Bản đồ vòng lặp video | [Mở công cụ](https://shirmtry.github.io/huytking-ideas-100/tools/video-loop-planner/) |
| IDEA-011 | Tạo link chiến dịch UTM | [Mở công cụ](https://shirmtry.github.io/huytking-ideas-100/tools/utm/) |
| IDEA-012 | Phòng thử tiêu đề A/B | [Mở công cụ](https://shirmtry.github.io/huytking-ideas-100/tools/headline-ab-desk/) |
| IDEA-013 | Bản mô tả landing page | [Mở công cụ](https://shirmtry.github.io/huytking-ideas-100/tools/landing-brief-builder/) |
| IDEA-014 | Lịch ra mắt sản phẩm | [Mở công cụ](https://shirmtry.github.io/huytking-ideas-100/tools/launch-calendar/) |
| IDEA-015 | Thẻ chân dung khách hàng | [Mở công cụ](https://shirmtry.github.io/huytking-ideas-100/tools/audience-persona-cards/) |
| IDEA-016 | Bộ biên soạn FAQ | [Mở công cụ](https://shirmtry.github.io/huytking-ideas-100/tools/faq-workshop/) |
| IDEA-017 | Ma trận định vị sản phẩm | [Mở công cụ](https://shirmtry.github.io/huytking-ideas-100/tools/positioning-matrix/) |
| IDEA-018 | Thử dòng tiêu đề email | [Mở công cụ](https://shirmtry.github.io/huytking-ideas-100/tools/email-subject-preview/) |
<!-- progress:end -->

Một bàn công cụ cho nội dung, marketing, lập trình, tài liệu và học tương tác. Mỗi công cụ giải quyết một việc rõ ràng ngay trong trình duyệt; không cần tài khoản.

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

Mở `http://127.0.0.1:4340`. Bản tĩnh tại `dist/` gồm dashboard và các công cụ đã tích hợp trong `tools/`. Giao diện không cần CDN hay thư viện runtime. Playwright chỉ dùng khi kiểm thử.

CI kiểm tra dữ liệu, logic từng công cụ, build và các luồng trình duyệt trên máy tính / điện thoại trước khi triển khai Pages. Repo phụ đề và cảnh quay có CI riêng.

## Cập nhật tiến độ

1. Sửa `data/ideas.mjs`, giữ 100 ID và slug duy nhất.
2. Công cụ tích hợp cần có vị trí trong `integratedTools` ở `src/model.mjs`, thư mục `tools/<slug>/` và logic/Playwright test riêng. Công cụ tĩnh được copy trực tiếp; công cụ đã có `scripts/build.mjs` tiếp tục dùng build của nó.
3. Kiểm thử, commit và push mã nguồn. Sau khi CI và Pages thành công tại commit đó, xác minh các slug:

   ```powershell
   node scripts/verify-releases.mjs teleprompter-desk broll-checklist interview-cue-cards huytking-utm-builder
   ```

4. Chạy lại test, build để cập nhật `IDEAS.md`, rồi commit/push bản ghi tiến độ. Script chỉ ghi hoàn thành nếu repo public, CI thành công tại HEAD, deployment khớp commit và website trả HTTP 200. Công cụ chung repo ghi commit đã kiểm tra trước commit cập nhật dữ liệu tiếp theo.

MIT · HUYTKING
