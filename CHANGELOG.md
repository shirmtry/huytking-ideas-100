# Changelog

## [1.0.0] - 2027-01-01

Hoàn thành đợt 100/100 công cụ, gồm 98 công cụ tích hợp và 2 bản độc lập.

82 công cụ mới được triển khai trong [d3af558](https://github.com/shirmtry/huytking-ideas-100/commit/d3af55876b1859137a6b516e7a55d191ad534be5). Xem [bằng chứng kiểm tra](docs/RELEASE-1.0.0.md), [validation](docs/VALIDATION.md) và [dashboard](https://shirmtry.github.io/huytking-ideas-100/).

### Added

- **IDEA-019 · Bộ thẻ lời chứng thực** — `testimonial-cards`.
- **IDEA-020 · Bản tái sử dụng nội dung** — `content-repurpose-map`.
- **IDEA-021 · Thiết kế JSON Schema** — `json-schema-workshop`.
- **IDEA-022 · Chuyển YAML và JSON** — `yaml-json-bridge`.
- **IDEA-023 · Bàn dựng câu SQL** — `sql-query-canvas`.
- **IDEA-024 · Lịch chạy cron trực quan** — `cron-calendar-preview`.
- **IDEA-025 · Lập phiên bản SemVer** — `semver-release-planner`.
- **IDEA-026 · Sổ yêu cầu API** — `api-request-notebook`.
- **IDEA-027 · Tra mã trạng thái HTTP** — `http-status-cards`.
- **IDEA-028 · Phòng chuyển động CSS** — `css-easing-lab`.
- **IDEA-029 · Sân chơi CSS Grid** — `css-grid-blueprint`.
- **IDEA-030 · Đọc đặc tả OpenAPI** — `openapi-reader`.
- **IDEA-031 · Sổ quyết định cuộc họp** — `meeting-decision-log`.
- **IDEA-032 · Bộ dựng quy trình SOP** — `sop-builder`.
- **IDEA-033 · Biên tập changelog** — `changelog-composer`.
- **IDEA-034 · Khung báo cáo tuần** — `weekly-report-desk`.
- **IDEA-035 · Từ điển thuật ngữ song ngữ** — `bilingual-glossary`.
- **IDEA-036 · Sổ nguồn tham khảo** — `reference-shelf`.
- **IDEA-037 · Kiểm tra chất lượng tài liệu** — `document-review-checklist`.
- **IDEA-038 · Sắp trang booklet** — `booklet-imposition`.
- **IDEA-039 · Kiểm tra cấu trúc đề mục** — `outline-inspector`.
- **IDEA-040 · Bảng bằng chứng nghiên cứu** — `evidence-matrix`.
- **IDEA-041 · Khám phá JSON Lines** — `jsonl-inspector`.
- **IDEA-042 · Ẩn danh dữ liệu JSON** — `json-redaction-desk`.
- **IDEA-043 · Dòng thời gian nhật ký** — `log-timeline`.
- **IDEA-044 · Kiểm tra lỗ hổng chuỗi đo** — `sensor-gap-checker`.
- **IDEA-045 · Khám phá GeoJSON** — `geojson-inspector`.
- **IDEA-046 · Tạo dữ liệu giả có seed** — `fixture-data-garden`.
- **IDEA-047 · Bàn hẹn nhiều múi giờ** — `timezone-meeting-grid`.
- **IDEA-048 · Kiểm tra định dạng ngày** — `date-format-inspector`.
- **IDEA-049 · Kính soi Unicode** — `unicode-inspector`.
- **IDEA-050 · Phòng phân tích đơn vị** — `dimensional-analysis-lab`.
- **IDEA-051 · Chia lịch trực công bằng** — `fair-rota-planner`.
- **IDEA-052 · Bảng trao đổi kỹ năng** — `skill-swap-board`.
- **IDEA-053 · Phủ ca tình nguyện** — `volunteer-coverage`.
- **IDEA-054 · Đặt mượn thiết bị câu lạc bộ** — `club-equipment-booking`.
- **IDEA-055 · Xếp chỗ sự kiện** — `event-seating-desk`.
- **IDEA-056 · Bảng quyết định có trọng số** — `weighted-choice-board`.
- **IDEA-057 · Bàn nhìn lại dự án** — `retrospective-board`.
- **IDEA-058 · Lịch sử dụng không gian** — `room-usage-planner`.
- **IDEA-059 · Bộ câu hỏi câu lạc bộ sách** — `reading-circle-cards`.
- **IDEA-060 · Kiosk hướng dẫn cộng đồng** — `community-info-kiosk`.
- **IDEA-061 · Dựng khuôn hộp giấy** — `paper-box-dieline`.
- **IDEA-062 · Tối ưu danh sách cắt gỗ** — `wood-cut-list`.
- **IDEA-063 · Bảng thêu pixel** — `cross-stitch-grid`.
- **IDEA-064 · Thẻ bước gấp giấy** — `origami-instruction-cards`.
- **IDEA-065 · Sơ đồ vườn ban công** — `balcony-garden-layout`.
- **IDEA-066 · Lịch gieo hạt tùy chỉnh** — `seed-sowing-calendar`.
- **IDEA-067 · Dệt mẫu hạt cườm** — `bead-pattern-designer`.
- **IDEA-068 · Tính khổ giấy sau gấp** — `paper-fold-calculator`.
- **IDEA-069 · Xếp vải theo rập chữ nhật** — `fabric-cut-layout`.
- **IDEA-070 · Bản bố trí góc trưng bày** — `display-shelf-planner`.
- **IDEA-071 · Thước đọc trên màn hình** — `reading-ruler`.
- **IDEA-072 · Bàn thử kiểu chữ dễ đọc** — `readability-type-preview`.
- **IDEA-073 · Sổ kiểm kê alt text** — `alt-text-inventory`.
- **IDEA-074 · Nhật ký kiểm tra bàn phím** — `keyboard-audit-log`.
- **IDEA-075 · Thử chủ đề phụ đề** — `caption-style-preview`.
- **IDEA-076 · Thử tùy chọn giảm chuyển động** — `reduced-motion-gallery`.
- **IDEA-077 · Mô phỏng nhận biết màu** — `color-vision-preview`.
- **IDEA-078 · Soạn bảng HTML có chú thích** — `accessible-table-builder`.
- **IDEA-079 · Checklist ngôn ngữ rõ ràng** — `plain-language-review`.
- **IDEA-080 · Sơ đồ điểm mốc trang** — `landmark-outline`.
- **IDEA-081 · Thang khoảng cách thiết kế** — `spacing-scale-studio`.
- **IDEA-082 · Chữ co giãn theo màn hình** — `fluid-type-designer`.
- **IDEA-083 · Bàn thiết kế bóng CSS** — `css-shadow-workbench`.
- **IDEA-084 · Phác hình border-radius** — `radius-sketchbook`.
- **IDEA-085 · Tạo họa tiết nền CSS** — `css-pattern-loom`.
- **IDEA-086 · Quản lý manifest biểu tượng** — `icon-manifest-builder`.
- **IDEA-087 · Khung thử responsive** — `responsive-frame-desk`.
- **IDEA-088 · Duyệt SVG sprite** — `svg-sprite-browser`.
- **IDEA-089 · Ánh xạ design token** — `design-token-mapper`.
- **IDEA-090 · Lưới dàn trang in** — `print-grid-generator`.
- **IDEA-091 · Bước chạy thuật toán sắp xếp** — `sorting-steps-lab`.
- **IDEA-092 · Máy trạng thái hữu hạn** — `state-machine-playground`.
- **IDEA-093 · Mạch cổng logic** — `logic-gate-sandbox`.
- **IDEA-094 · Vườn tự động tế bào** — `cellular-automata-garden`.
- **IDEA-095 · Mô phỏng túi xác suất** — `probability-bag-lab`.
- **IDEA-096 · Biến hình tọa độ** — `geometry-transform-lab`.
- **IDEA-097 · Thanh phân số tương tác** — `fraction-strips`.
- **IDEA-098 · Tìm đường trên đồ thị** — `graph-path-explorer`.
- **IDEA-099 · Máy ảo ngăn xếp nhỏ** — `stack-machine-lab`.
- **IDEA-100 · Sân chơi cân bằng lực** — `balance-beam-simulator`.

[1.0.0]: https://github.com/shirmtry/huytking-ideas-100/releases/tag/v1.0.0
