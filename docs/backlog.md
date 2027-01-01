# Backlog 94 ý tưởng còn lại

**100/100 đã xong · 0 còn lại.** Chỉ đánh dấu sau xác minh CI, Pages và HTTP trong data/completed.json.

## Đối chiếu nguồn

- data/ideas.mjs và IDEAS.md giữ đủ 100 ID duy nhất; công cụ tích hợp nằm trong tools/.
- D:/github-100: 85 thư mục ý tưởng thực tế; _generator/apps/a01.mjs…a08.mjs chứa 87 spec. Thiếu thư mục tinh-bmi và tinh-nhu-cau-nuoc.
- Nguồn này là danh sách tiện ích khác, không có mapping 1:1 sang 100 brief của repo. Giữ nguyên danh sách chuẩn của repo.
- Sáu ý tưởng ban đầu đã xong: IDEA-001, 002, 003, 005, 006, 011. Bốn tool tích hợp được giữ nguyên.
- Giữ cả 94 mục ban đầu trong bảng sau mỗi lần phát hành để có lịch sử đối chiếu.

## Thứ tự batch

- Batch 1: 12 ý tưởng; IDEA-004, IDEA-007, IDEA-008, IDEA-009, IDEA-010, IDEA-012, IDEA-013, IDEA-014, IDEA-015, IDEA-016, IDEA-017, IDEA-018.
- Batch 2: 12 ý tưởng; IDEA-019, IDEA-020, IDEA-021, IDEA-022, IDEA-023, IDEA-024, IDEA-025, IDEA-026, IDEA-027, IDEA-028, IDEA-029, IDEA-030.
- Batch 3: 12 ý tưởng; IDEA-031, IDEA-032, IDEA-033, IDEA-034, IDEA-035, IDEA-036, IDEA-037, IDEA-038, IDEA-039, IDEA-040, IDEA-041, IDEA-042.
- Batch 4: 12 ý tưởng; IDEA-043, IDEA-044, IDEA-045, IDEA-046, IDEA-047, IDEA-048, IDEA-049, IDEA-050, IDEA-051, IDEA-052, IDEA-053, IDEA-054.
- Batch 5: 12 ý tưởng; IDEA-055, IDEA-056, IDEA-057, IDEA-058, IDEA-059, IDEA-060, IDEA-061, IDEA-062, IDEA-063, IDEA-064, IDEA-065, IDEA-066.
- Batch 6: 12 ý tưởng; IDEA-067, IDEA-068, IDEA-069, IDEA-070, IDEA-071, IDEA-072, IDEA-073, IDEA-074, IDEA-075, IDEA-076, IDEA-077, IDEA-078.
- Batch 7: 12 ý tưởng; IDEA-079, IDEA-080, IDEA-081, IDEA-082, IDEA-083, IDEA-084, IDEA-085, IDEA-086, IDEA-087, IDEA-088, IDEA-089, IDEA-090.
- Batch 8: 10 ý tưởng; IDEA-091, IDEA-092, IDEA-093, IDEA-094, IDEA-095, IDEA-096, IDEA-097, IDEA-098, IDEA-099, IDEA-100.

## Bảng triển khai

| ID | Tên | Slug / loại tool | Ưu tiên | Effort | Phụ thuộc | Batch | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- | --- |
| IDEA-004 | Sổ nối cảnh | continuity-notebook / Video & kể chuyện | P0 | Vừa | ES modules / DOM / localStorage | 1 | Đã xác minh |
| IDEA-007 | Bản nhịp câu chuyện | story-beat-board / Video & kể chuyện | P0 | Vừa | ES modules / DOM / localStorage | 1 | Đã xác minh |
| IDEA-008 | Nhật ký take quay | take-logbook / Video & kể chuyện | P0 | Lớn | ES modules / DOM / localStorage | 1 | Đã xác minh |
| IDEA-009 | Kế hoạch quay theo địa điểm | location-call-sheet / Video & kể chuyện | P0 | Lớn | ES modules / DOM / localStorage | 1 | Đã xác minh |
| IDEA-010 | Bản đồ vòng lặp video | video-loop-planner / Video & kể chuyện | P0 | Lớn | ES modules / DOM / localStorage | 1 | Đã xác minh |
| IDEA-012 | Phòng thử tiêu đề A/B | headline-ab-desk / Marketing & nội dung | P0 | Nhỏ | ES modules / DOM / localStorage | 1 | Đã xác minh |
| IDEA-013 | Bản mô tả landing page | landing-brief-builder / Marketing & nội dung | P0 | Nhỏ | ES modules / DOM / localStorage | 1 | Đã xác minh |
| IDEA-014 | Lịch ra mắt sản phẩm | launch-calendar / Marketing & nội dung | P0 | Vừa | Date / Intl / ICS | 1 | Đã xác minh |
| IDEA-015 | Thẻ chân dung khách hàng | audience-persona-cards / Marketing & nội dung | P0 | Vừa | ES modules / DOM / localStorage | 1 | Đã xác minh |
| IDEA-016 | Bộ biên soạn FAQ | faq-workshop / Marketing & nội dung | P0 | Vừa | ES modules / DOM / localStorage | 1 | Đã xác minh |
| IDEA-017 | Ma trận định vị sản phẩm | positioning-matrix / Marketing & nội dung | P0 | Vừa | ES modules / DOM / localStorage | 1 | Đã xác minh |
| IDEA-018 | Thử dòng tiêu đề email | email-subject-preview / Marketing & nội dung | P0 | Lớn | ES modules / DOM / localStorage | 1 | Đã xác minh |
| IDEA-019 | Bộ thẻ lời chứng thực | testimonial-cards / Marketing & nội dung | P0 | Lớn | ES modules / DOM / localStorage | 2 | Đã xác minh |
| IDEA-020 | Bản tái sử dụng nội dung | content-repurpose-map / Marketing & nội dung | P0 | Lớn | ES modules / DOM / localStorage | 2 | Đã xác minh |
| IDEA-021 | Thiết kế JSON Schema | json-schema-workshop / Lập trình & giao diện | P1 | Nhỏ | ES modules / DOM / localStorage | 2 | Đã xác minh |
| IDEA-022 | Chuyển YAML và JSON | yaml-json-bridge / Lập trình & giao diện | P1 | Nhỏ | ES modules / DOM / localStorage | 2 | Đã xác minh |
| IDEA-023 | Bàn dựng câu SQL | sql-query-canvas / Lập trình & giao diện | P1 | Nhỏ | ES modules / DOM / localStorage | 2 | Đã xác minh |
| IDEA-024 | Lịch chạy cron trực quan | cron-calendar-preview / Lập trình & giao diện | P1 | Vừa | Date / Intl / ICS | 2 | Đã xác minh |
| IDEA-025 | Lập phiên bản SemVer | semver-release-planner / Lập trình & giao diện | P1 | Vừa | ES modules / DOM / localStorage | 2 | Đã xác minh |
| IDEA-026 | Sổ yêu cầu API | api-request-notebook / Lập trình & giao diện | P1 | Vừa | ES modules / DOM / localStorage | 2 | Đã xác minh |
| IDEA-027 | Tra mã trạng thái HTTP | http-status-cards / Lập trình & giao diện | P1 | Vừa | ES modules / DOM / localStorage | 2 | Đã xác minh |
| IDEA-028 | Phòng chuyển động CSS | css-easing-lab / Lập trình & giao diện | P1 | Lớn | ES modules / DOM / localStorage | 2 | Đã xác minh |
| IDEA-029 | Sân chơi CSS Grid | css-grid-blueprint / Lập trình & giao diện | P1 | Lớn | DOM / SVG | 2 | Đã xác minh |
| IDEA-030 | Đọc đặc tả OpenAPI | openapi-reader / Lập trình & giao diện | P1 | Lớn | ES modules / DOM / localStorage | 2 | Đã xác minh |
| IDEA-031 | Sổ quyết định cuộc họp | meeting-decision-log / Tài liệu & tri thức | P1 | Nhỏ | ES modules / DOM / localStorage | 3 | Đã xác minh |
| IDEA-032 | Bộ dựng quy trình SOP | sop-builder / Tài liệu & tri thức | P1 | Nhỏ | ES modules / DOM / localStorage | 3 | Đã xác minh |
| IDEA-033 | Biên tập changelog | changelog-composer / Tài liệu & tri thức | P1 | Nhỏ | ES modules / DOM / localStorage | 3 | Đã xác minh |
| IDEA-034 | Khung báo cáo tuần | weekly-report-desk / Tài liệu & tri thức | P1 | Vừa | ES modules / DOM / localStorage | 3 | Đã xác minh |
| IDEA-035 | Từ điển thuật ngữ song ngữ | bilingual-glossary / Tài liệu & tri thức | P1 | Vừa | ES modules / DOM / localStorage | 3 | Đã xác minh |
| IDEA-036 | Sổ nguồn tham khảo | reference-shelf / Tài liệu & tri thức | P1 | Vừa | ES modules / DOM / localStorage | 3 | Đã xác minh |
| IDEA-037 | Kiểm tra chất lượng tài liệu | document-review-checklist / Tài liệu & tri thức | P1 | Vừa | ES modules / DOM / localStorage | 3 | Đã xác minh |
| IDEA-038 | Sắp trang booklet | booklet-imposition / Tài liệu & tri thức | P1 | Lớn | ES modules / DOM / localStorage | 3 | Đã xác minh |
| IDEA-039 | Kiểm tra cấu trúc đề mục | outline-inspector / Tài liệu & tri thức | P1 | Lớn | ES modules / DOM / localStorage | 3 | Đã xác minh |
| IDEA-040 | Bảng bằng chứng nghiên cứu | evidence-matrix / Tài liệu & tri thức | P1 | Lớn | ES modules / DOM / localStorage | 3 | Đã xác minh |
| IDEA-041 | Khám phá JSON Lines | jsonl-inspector / Dữ liệu & thời gian | P1 | Nhỏ | ES modules / DOM / localStorage | 3 | Đã xác minh |
| IDEA-042 | Ẩn danh dữ liệu JSON | json-redaction-desk / Dữ liệu & thời gian | P1 | Nhỏ | ES modules / DOM / localStorage | 3 | Đã xác minh |
| IDEA-043 | Dòng thời gian nhật ký | log-timeline / Dữ liệu & thời gian | P1 | Nhỏ | ES modules / DOM / localStorage | 4 | Đã xác minh |
| IDEA-044 | Kiểm tra lỗ hổng chuỗi đo | sensor-gap-checker / Dữ liệu & thời gian | P1 | Vừa | ES modules / DOM / localStorage | 4 | Đã xác minh |
| IDEA-045 | Khám phá GeoJSON | geojson-inspector / Dữ liệu & thời gian | P1 | Vừa | ES modules / DOM / localStorage | 4 | Đã xác minh |
| IDEA-046 | Tạo dữ liệu giả có seed | fixture-data-garden / Dữ liệu & thời gian | P1 | Vừa | ES modules / DOM / localStorage | 4 | Đã xác minh |
| IDEA-047 | Bàn hẹn nhiều múi giờ | timezone-meeting-grid / Dữ liệu & thời gian | P1 | Vừa | Date / Intl / ICS | 4 | Đã xác minh |
| IDEA-048 | Kiểm tra định dạng ngày | date-format-inspector / Dữ liệu & thời gian | P1 | Lớn | ES modules / DOM / localStorage | 4 | Đã xác minh |
| IDEA-049 | Kính soi Unicode | unicode-inspector / Dữ liệu & thời gian | P1 | Lớn | ES modules / DOM / localStorage | 4 | Đã xác minh |
| IDEA-050 | Phòng phân tích đơn vị | dimensional-analysis-lab / Dữ liệu & thời gian | P1 | Lớn | ES modules / DOM / localStorage | 4 | Đã xác minh |
| IDEA-051 | Chia lịch trực công bằng | fair-rota-planner / Nhóm & cộng đồng | P1 | Nhỏ | ES modules / DOM / localStorage | 4 | Đã xác minh |
| IDEA-052 | Bảng trao đổi kỹ năng | skill-swap-board / Nhóm & cộng đồng | P1 | Nhỏ | ES modules / DOM / localStorage | 4 | Đã xác minh |
| IDEA-053 | Phủ ca tình nguyện | volunteer-coverage / Nhóm & cộng đồng | P1 | Nhỏ | ES modules / DOM / localStorage | 4 | Đã xác minh |
| IDEA-054 | Đặt mượn thiết bị câu lạc bộ | club-equipment-booking / Nhóm & cộng đồng | P1 | Vừa | ES modules / DOM / localStorage | 4 | Đã xác minh |
| IDEA-055 | Xếp chỗ sự kiện | event-seating-desk / Nhóm & cộng đồng | P1 | Vừa | ES modules / DOM / localStorage | 5 | Đã xác minh |
| IDEA-056 | Bảng quyết định có trọng số | weighted-choice-board / Nhóm & cộng đồng | P1 | Vừa | ES modules / DOM / localStorage | 5 | Đã xác minh |
| IDEA-057 | Bàn nhìn lại dự án | retrospective-board / Nhóm & cộng đồng | P1 | Vừa | ES modules / DOM / localStorage | 5 | Đã xác minh |
| IDEA-058 | Lịch sử dụng không gian | room-usage-planner / Nhóm & cộng đồng | P1 | Lớn | ES modules / DOM / localStorage | 5 | Đã xác minh |
| IDEA-059 | Bộ câu hỏi câu lạc bộ sách | reading-circle-cards / Nhóm & cộng đồng | P1 | Lớn | ES modules / DOM / localStorage | 5 | Đã xác minh |
| IDEA-060 | Kiosk hướng dẫn cộng đồng | community-info-kiosk / Nhóm & cộng đồng | P1 | Lớn | ES modules / DOM / localStorage | 5 | Đã xác minh |
| IDEA-061 | Dựng khuôn hộp giấy | paper-box-dieline / Thủ công & không gian | P1 | Nhỏ | ES modules / DOM / localStorage | 5 | Đã xác minh |
| IDEA-062 | Tối ưu danh sách cắt gỗ | wood-cut-list / Thủ công & không gian | P1 | Nhỏ | ES modules / DOM / localStorage | 5 | Đã xác minh |
| IDEA-063 | Bảng thêu pixel | cross-stitch-grid / Thủ công & không gian | P1 | Nhỏ | DOM / SVG | 5 | Đã xác minh |
| IDEA-064 | Thẻ bước gấp giấy | origami-instruction-cards / Thủ công & không gian | P1 | Vừa | ES modules / DOM / localStorage | 5 | Đã xác minh |
| IDEA-065 | Sơ đồ vườn ban công | balcony-garden-layout / Thủ công & không gian | P1 | Vừa | ES modules / DOM / localStorage | 5 | Đã xác minh |
| IDEA-066 | Lịch gieo hạt tùy chỉnh | seed-sowing-calendar / Thủ công & không gian | P1 | Vừa | Date / Intl / ICS | 5 | Đã xác minh |
| IDEA-067 | Dệt mẫu hạt cườm | bead-pattern-designer / Thủ công & không gian | P1 | Vừa | ES modules / DOM / localStorage | 6 | Đã xác minh |
| IDEA-068 | Tính khổ giấy sau gấp | paper-fold-calculator / Thủ công & không gian | P1 | Lớn | ES modules / DOM / localStorage | 6 | Đã xác minh |
| IDEA-069 | Xếp vải theo rập chữ nhật | fabric-cut-layout / Thủ công & không gian | P1 | Lớn | ES modules / DOM / localStorage | 6 | Đã xác minh |
| IDEA-070 | Bản bố trí góc trưng bày | display-shelf-planner / Thủ công & không gian | P1 | Lớn | ES modules / DOM / localStorage | 6 | Đã xác minh |
| IDEA-071 | Thước đọc trên màn hình | reading-ruler / Khả năng tiếp cận | P1 | Nhỏ | ES modules / DOM / localStorage | 6 | Đã xác minh |
| IDEA-072 | Bàn thử kiểu chữ dễ đọc | readability-type-preview / Khả năng tiếp cận | P1 | Nhỏ | ES modules / DOM / localStorage | 6 | Đã xác minh |
| IDEA-073 | Sổ kiểm kê alt text | alt-text-inventory / Khả năng tiếp cận | P1 | Nhỏ | ES modules / DOM / localStorage | 6 | Đã xác minh |
| IDEA-074 | Nhật ký kiểm tra bàn phím | keyboard-audit-log / Khả năng tiếp cận | P1 | Vừa | ES modules / DOM / localStorage | 6 | Đã xác minh |
| IDEA-075 | Thử chủ đề phụ đề | caption-style-preview / Khả năng tiếp cận | P1 | Vừa | ES modules / DOM / localStorage | 6 | Đã xác minh |
| IDEA-076 | Thử tùy chọn giảm chuyển động | reduced-motion-gallery / Khả năng tiếp cận | P1 | Vừa | ES modules / DOM / localStorage | 6 | Đã xác minh |
| IDEA-077 | Mô phỏng nhận biết màu | color-vision-preview / Khả năng tiếp cận | P1 | Vừa | ES modules / DOM / localStorage | 6 | Đã xác minh |
| IDEA-078 | Soạn bảng HTML có chú thích | accessible-table-builder / Khả năng tiếp cận | P1 | Lớn | ES modules / DOM / localStorage | 6 | Đã xác minh |
| IDEA-079 | Checklist ngôn ngữ rõ ràng | plain-language-review / Khả năng tiếp cận | P1 | Lớn | ES modules / DOM / localStorage | 7 | Đã xác minh |
| IDEA-080 | Sơ đồ điểm mốc trang | landmark-outline / Khả năng tiếp cận | P1 | Lớn | ES modules / DOM / localStorage | 7 | Đã xác minh |
| IDEA-081 | Thang khoảng cách thiết kế | spacing-scale-studio / Thiết kế web | P2 | Nhỏ | ES modules / DOM / localStorage | 7 | Đã xác minh |
| IDEA-082 | Chữ co giãn theo màn hình | fluid-type-designer / Thiết kế web | P2 | Nhỏ | ES modules / DOM / localStorage | 7 | Đã xác minh |
| IDEA-083 | Bàn thiết kế bóng CSS | css-shadow-workbench / Thiết kế web | P2 | Nhỏ | ES modules / DOM / localStorage | 7 | Đã xác minh |
| IDEA-084 | Phác hình border-radius | radius-sketchbook / Thiết kế web | P2 | Vừa | ES modules / DOM / localStorage | 7 | Đã xác minh |
| IDEA-085 | Tạo họa tiết nền CSS | css-pattern-loom / Thiết kế web | P2 | Vừa | ES modules / DOM / localStorage | 7 | Đã xác minh |
| IDEA-086 | Quản lý manifest biểu tượng | icon-manifest-builder / Thiết kế web | P2 | Vừa | ES modules / DOM / localStorage | 7 | Đã xác minh |
| IDEA-087 | Khung thử responsive | responsive-frame-desk / Thiết kế web | P2 | Vừa | ES modules / DOM / localStorage | 7 | Đã xác minh |
| IDEA-088 | Duyệt SVG sprite | svg-sprite-browser / Thiết kế web | P2 | Lớn | DOM / SVG | 7 | Đã xác minh |
| IDEA-089 | Ánh xạ design token | design-token-mapper / Thiết kế web | P2 | Lớn | ES modules / DOM / localStorage | 7 | Đã xác minh |
| IDEA-090 | Lưới dàn trang in | print-grid-generator / Thiết kế web | P2 | Lớn | DOM / SVG | 7 | Đã xác minh |
| IDEA-091 | Bước chạy thuật toán sắp xếp | sorting-steps-lab / Mô phỏng & học tương tác | P2 | Nhỏ | ES modules / DOM / localStorage | 8 | Đã xác minh |
| IDEA-092 | Máy trạng thái hữu hạn | state-machine-playground / Mô phỏng & học tương tác | P2 | Nhỏ | ES modules / DOM / localStorage | 8 | Đã xác minh |
| IDEA-093 | Mạch cổng logic | logic-gate-sandbox / Mô phỏng & học tương tác | P2 | Nhỏ | ES modules / DOM / localStorage | 8 | Đã xác minh |
| IDEA-094 | Vườn tự động tế bào | cellular-automata-garden / Mô phỏng & học tương tác | P2 | Vừa | ES modules / DOM / localStorage | 8 | Đã xác minh |
| IDEA-095 | Mô phỏng túi xác suất | probability-bag-lab / Mô phỏng & học tương tác | P2 | Vừa | ES modules / DOM / localStorage | 8 | Đã xác minh |
| IDEA-096 | Biến hình tọa độ | geometry-transform-lab / Mô phỏng & học tương tác | P2 | Vừa | DOM / SVG | 8 | Đã xác minh |
| IDEA-097 | Thanh phân số tương tác | fraction-strips / Mô phỏng & học tương tác | P2 | Vừa | ES modules / DOM / localStorage | 8 | Đã xác minh |
| IDEA-098 | Tìm đường trên đồ thị | graph-path-explorer / Mô phỏng & học tương tác | P2 | Lớn | ES modules / DOM / localStorage | 8 | Đã xác minh |
| IDEA-099 | Máy ảo ngăn xếp nhỏ | stack-machine-lab / Mô phỏng & học tương tác | P2 | Lớn | ES modules / DOM / localStorage | 8 | Đã xác minh |
| IDEA-100 | Sân chơi cân bằng lực | balance-beam-simulator / Mô phỏng & học tương tác | P2 | Lớn | ES modules / DOM / localStorage | 8 | Đã xác minh |
