// Original project briefs. Existing projects are excluded in exclusions.json.
const groups = [
  ['Video & kể chuyện', [
    ['Bàn phụ đề SRT / VTT', 'huytking-subtitle-studio', 'Nhập phụ đề có sẵn, sửa câu và mốc thời gian, dịch toàn bộ timeline rồi xuất SRT hoặc VTT.'],
    ['Bảng cảnh quay', 'huytking-shot-planner', 'Lập từng cảnh với cỡ cảnh, địa điểm, đạo cụ và thời lượng; sắp xếp rồi in shot list cho buổi quay.'],
    ['Máy nhắc lời trong trình duyệt', 'teleprompter-desk', 'Cuộn kịch bản theo tốc độ tùy chỉnh, đảo gương và điều khiển bằng phím trong chế độ trình chiếu.'],
    ['Sổ nối cảnh', 'continuity-notebook', 'Ghi trang phục, vị trí vật dụng và ảnh tham chiếu do người dùng đưa vào cho từng take để tránh sai nối cảnh.'],
    ['Danh sách B-roll', 'broll-checklist', 'Tách chủ đề thành cảnh minh họa, gắn trạng thái đã quay và xuất danh sách theo địa điểm.'],
    ['Thẻ phỏng vấn', 'interview-cue-cards', 'Chia câu hỏi thành vòng mở đầu, đào sâu và kết; tạo bộ thẻ in với ô ghi câu hỏi tiếp nối.'],
    ['Bản nhịp câu chuyện', 'story-beat-board', 'Sắp xếp mở đầu, trở ngại, bước ngoặt và kết thúc trên trục thời gian; tính tỷ lệ mỗi đoạn.'],
    ['Nhật ký take quay', 'take-logbook', 'Đánh dấu take đạt, vấn đề hình và tiếng, timecode ghi chú; xuất bảng giao cho người dựng.'],
    ['Kế hoạch quay theo địa điểm', 'location-call-sheet', 'Gom cảnh theo địa điểm, người tham gia và giờ hẹn; in lịch gọi quay gọn một trang.'],
    ['Bản đồ vòng lặp video', 'video-loop-planner', 'Viết câu mở và câu kết theo cặp, đối chiếu độ nối mạch và xuất thẻ kịch bản video ngắn.']
  ]],
  ['Marketing & nội dung', [
    ['Tạo link chiến dịch UTM', 'huytking-utm-builder', 'Tạo và lưu URL chiến dịch, giữ query có sẵn, xuất CSV để bàn giao link theo kênh.'],
    ['Phòng thử tiêu đề A/B', 'headline-ab-desk', 'Đặt các tiêu đề cạnh nhau, ghi giả thuyết và số liệu người dùng nhập; lưu quyết định cho từng thử nghiệm.'],
    ['Bản mô tả landing page', 'landing-brief-builder', 'Điền đối tượng, vấn đề, bằng chứng và lời kêu gọi; xuất brief HTML in được cho người thiết kế.'],
    ['Lịch ra mắt sản phẩm', 'launch-calendar', 'Tạo mốc trước, trong và sau ngày ra mắt; dịch toàn bộ lịch khi đổi ngày và xuất ICS.'],
    ['Thẻ chân dung khách hàng', 'audience-persona-cards', 'Ghi nhu cầu, trở ngại, ngữ cảnh và giả định cần xác minh; in các thẻ để thảo luận với nhóm.'],
    ['Bộ biên soạn FAQ', 'faq-workshop', 'Nhóm câu hỏi, nối từng câu với bằng chứng và xuất HTML cùng JSON-LD để người viết kiểm tra.'],
    ['Ma trận định vị sản phẩm', 'positioning-matrix', 'So sánh lợi ích và bằng chứng của các lựa chọn do người dùng nhập trên bảng hai trục.'],
    ['Thử dòng tiêu đề email', 'email-subject-preview', 'Xem tiêu đề và preheader trong các chiều rộng giả lập, đếm ký tự và ghi phương án sẽ thử.'],
    ['Bộ thẻ lời chứng thực', 'testimonial-cards', 'Nhập trích dẫn có sự đồng ý, nguồn và ngày; tạo bố cục thẻ HTML có chú thích nguồn.'],
    ['Bản tái sử dụng nội dung', 'content-repurpose-map', 'Tách một nội dung gốc thành bài viết, carousel và thư; theo dõi mục nào đã có bản nháp.']
  ]],
  ['Lập trình & giao diện', [
    ['Thiết kế JSON Schema', 'json-schema-workshop', 'Tạo trường, kiểu và ràng buộc trong biểu mẫu; xem schema và dữ liệu mẫu ở hai ô cạnh nhau.'],
    ['Chuyển YAML và JSON', 'yaml-json-bridge', 'Chuyển cấu hình giữa hai định dạng, chỉ vị trí lỗi và giữ rõ các khác biệt về kiểu dữ liệu.'],
    ['Bàn dựng câu SQL', 'sql-query-canvas', 'Chọn bảng mẫu, nối khóa, nhóm và lọc bằng giao diện; chỉ xuất SQL để người dùng kiểm tra.'],
    ['Lịch chạy cron trực quan', 'cron-calendar-preview', 'Giải thích từng trường cron, xem các lần chạy trong múi giờ đã chọn và lưu mẫu lịch.'],
    ['Lập phiên bản SemVer', 'semver-release-planner', 'Ghi thay đổi breaking, feature và fix; đề xuất phiên bản theo quy tắc người dùng xác nhận.'],
    ['Sổ yêu cầu API', 'api-request-notebook', 'Soạn method, URL, header và ví dụ body; xuất bộ sưu tập cục bộ không lưu khóa bí mật trong mẫu.'],
    ['Tra mã trạng thái HTTP', 'http-status-cards', 'Tìm mã phản hồi, xem ví dụ xử lý và tự tạo bộ thẻ hướng dẫn cho API của nhóm.'],
    ['Phòng chuyển động CSS', 'css-easing-lab', 'Kéo điểm điều khiển cubic-bezier, so sánh chuyển động và sao chép CSS có tùy chọn giảm chuyển động.'],
    ['Sân chơi CSS Grid', 'css-grid-blueprint', 'Kéo các vùng trên lưới, đặt khoảng cách và xem mã grid-template-areas tương ứng.'],
    ['Đọc đặc tả OpenAPI', 'openapi-reader', 'Mở đặc tả do người dùng cung cấp, tìm endpoint và tạo tài liệu HTML tĩnh có ví dụ request.']
  ]],
  ['Tài liệu & tri thức', [
    ['Sổ quyết định cuộc họp', 'meeting-decision-log', 'Tách quyết định, người phụ trách, hạn và lý do; xuất biên bản cùng lịch sử sửa đổi cục bộ.'],
    ['Bộ dựng quy trình SOP', 'sop-builder', 'Viết bước, đầu vào, đầu ra và điểm kiểm tra; tạo tài liệu in có ô ký xác nhận hoàn thành.'],
    ['Biên tập changelog', 'changelog-composer', 'Phân nhóm thay đổi theo bản phát hành, kéo thả mục và xuất Markdown thống nhất.'],
    ['Khung báo cáo tuần', 'weekly-report-desk', 'Gắn kết quả với bằng chứng, trở ngại và bước tiếp theo; xuất báo cáo Markdown hoặc HTML.'],
    ['Từ điển thuật ngữ song ngữ', 'bilingual-glossary', 'Lưu thuật ngữ, định nghĩa, ví dụ và nguồn; phát hiện mục trùng và xuất TBX hoặc CSV.'],
    ['Sổ nguồn tham khảo', 'reference-shelf', 'Ghi tác giả, ngày, tiêu đề và URL; tìm nguồn và xuất BibTeX với trường thiếu được đánh dấu.'],
    ['Kiểm tra chất lượng tài liệu', 'document-review-checklist', 'Tạo checklist riêng cho báo cáo, hướng dẫn và đề xuất; lưu bằng chứng cho từng tiêu chí.'],
    ['Sắp trang booklet', 'booklet-imposition', 'Nhập số trang và khổ giấy, xem cặp trang gấp sách và xuất sơ đồ in minh họa.'],
    ['Kiểm tra cấu trúc đề mục', 'outline-inspector', 'Dán danh sách heading để tìm cấp nhảy, tiêu đề trùng và mục thiếu nội dung; xuất dàn ý sửa.'],
    ['Bảng bằng chứng nghiên cứu', 'evidence-matrix', 'Ghép từng khẳng định với nguồn, đoạn ghi chú và mức xác minh do người dùng đánh giá.']
  ]],
  ['Dữ liệu & thời gian', [
    ['Khám phá JSON Lines', 'jsonl-inspector', 'Đọc JSONL từng dòng, chỉ dòng lỗi, thống kê trường và xuất tập con theo bộ lọc.'],
    ['Ẩn danh dữ liệu JSON', 'json-redaction-desk', 'Chọn đường dẫn cần xóa hoặc thay thế, xem trước khác biệt và xuất bản đã che thông tin.'],
    ['Dòng thời gian nhật ký', 'log-timeline', 'Nhập log văn bản có timestamp, gom mức độ và soi khoảng ngừng giữa hai sự kiện.'],
    ['Kiểm tra lỗ hổng chuỗi đo', 'sensor-gap-checker', 'Tìm mốc thời gian thiếu, trùng và sai thứ tự trong dữ liệu cảm biến do người dùng cung cấp.'],
    ['Khám phá GeoJSON', 'geojson-inspector', 'Kiểm tra cấu trúc hình học, xem bounding box và lọc thuộc tính trước khi xuất GeoJSON.'],
    ['Tạo dữ liệu giả có seed', 'fixture-data-garden', 'Dựng bản ghi thử nghiệm có seed tái lập, ràng buộc trường và xuất JSONL hoặc CSV.'],
    ['Bàn hẹn nhiều múi giờ', 'timezone-meeting-grid', 'Đặt giờ làm việc theo thành phố, xem vùng giờ trùng nhau và xuất lời hẹn ICS.'],
    ['Kiểm tra định dạng ngày', 'date-format-inspector', 'Đối chiếu mẫu ngày người dùng nhập với các cách diễn giải và đánh dấu ngày mơ hồ.'],
    ['Kính soi Unicode', 'unicode-inspector', 'Xem code point, ký tự ẩn, dấu tổ hợp và khác biệt giữa các dạng chuẩn hóa của văn bản.'],
    ['Phòng phân tích đơn vị', 'dimensional-analysis-lab', 'Ghép biểu thức đơn vị, rút gọn chiều đo và phát hiện phép cộng hai đại lượng không tương thích.']
  ]],
  ['Nhóm & cộng đồng', [
    ['Chia lịch trực công bằng', 'fair-rota-planner', 'Nhập khung rảnh, số ca và ràng buộc; đề xuất phân ca rồi cho phép chỉnh bằng tay.'],
    ['Bảng trao đổi kỹ năng', 'skill-swap-board', 'Lưu kỹ năng có thể dạy và muốn học của thành viên; tìm cặp trao đổi theo thời gian rảnh.'],
    ['Phủ ca tình nguyện', 'volunteer-coverage', 'Xem số người cần và đã đăng ký ở từng vị trí, đánh dấu thiếu và in bảng phân công.'],
    ['Đặt mượn thiết bị câu lạc bộ', 'club-equipment-booking', 'Ghi lịch mượn trả, người phụ trách và phát hiện hai lượt đặt trùng thời gian.'],
    ['Xếp chỗ sự kiện', 'event-seating-desk', 'Kéo khách vào bàn, giữ nhóm đi cùng và in sơ đồ chỗ ngồi có tìm tên không dấu.'],
    ['Bảng quyết định có trọng số', 'weighted-choice-board', 'Đặt tiêu chí, trọng số và điểm; kiểm tra thay đổi kết quả khi điều chỉnh giả định.'],
    ['Bàn nhìn lại dự án', 'retrospective-board', 'Gom điều tốt, vướng mắc và hành động; bầu phiếu tại một thiết bị rồi xuất biên bản.'],
    ['Lịch sử dụng không gian', 'room-usage-planner', 'Lập các khung đặt phòng, tìm xung đột và xem tỷ lệ sử dụng theo tuần.'],
    ['Bộ câu hỏi câu lạc bộ sách', 'reading-circle-cards', 'Ghi câu hỏi từ sách người dùng tự nhập, xếp theo buổi và in thẻ điều phối thảo luận.'],
    ['Kiosk hướng dẫn cộng đồng', 'community-info-kiosk', 'Soạn bảng chỉ dẫn và thông tin liên hệ, xem chế độ màn hình lớn và đóng gói bản tĩnh.']
  ]],
  ['Thủ công & không gian', [
    ['Dựng khuôn hộp giấy', 'paper-box-dieline', 'Nhập kích thước hộp, tai dán và độ dày; xem khuôn 2D có đường cắt gấp rồi xuất SVG.'],
    ['Tối ưu danh sách cắt gỗ', 'wood-cut-list', 'Xếp các đoạn cần cắt lên thanh gỗ tiêu chuẩn, tính hao hụt và in sơ đồ cắt có độ rộng lưỡi.'],
    ['Bảng thêu pixel', 'cross-stitch-grid', 'Vẽ ô màu trên lưới, gán ký hiệu chỉ và xuất mẫu in cùng bảng thống kê mũi thêu.'],
    ['Thẻ bước gấp giấy', 'origami-instruction-cards', 'Sắp xếp các bước hướng dẫn tự viết với sơ đồ SVG đơn giản, xuất trang hướng dẫn có đánh số.'],
    ['Sơ đồ vườn ban công', 'balcony-garden-layout', 'Đặt chậu theo kích thước trên mặt bằng, ghi nắng và kiểm tra phần lối đi còn trống.'],
    ['Lịch gieo hạt tùy chỉnh', 'seed-sowing-calendar', 'Nhập thời gian nảy mầm và sang chậu từ bao bì hạt; tạo lịch chăm từng lô và xuất ICS.'],
    ['Dệt mẫu hạt cườm', 'bead-pattern-designer', 'Tô hoa văn lặp theo hàng, đếm từng màu và xuất sơ đồ ký hiệu để làm vòng hoặc móc khóa.'],
    ['Tính khổ giấy sau gấp', 'paper-fold-calculator', 'Mô phỏng các nếp gấp đôi, chia ba và lề; xem kích thước từng panel và sơ đồ đánh dấu.'],
    ['Xếp vải theo rập chữ nhật', 'fabric-cut-layout', 'Nhập các miếng rập chữ nhật, hướng sợi và mép chừa; thử phương án xếp trên khổ vải.'],
    ['Bản bố trí góc trưng bày', 'display-shelf-planner', 'Vẽ kệ theo kích thước, đặt vật trưng bày dạng khối và xuất bảng đo để sắp xếp ngoài đời.']
  ]],
  ['Khả năng tiếp cận', [
    ['Thước đọc trên màn hình', 'reading-ruler', 'Mở văn bản do người dùng nhập với dải dẫn dòng, chỉnh độ rộng, chiều cao và phím chuyển dòng.'],
    ['Bàn thử kiểu chữ dễ đọc', 'readability-type-preview', 'So sánh font có sẵn, cỡ chữ, khoảng dòng và độ dài dòng bằng cùng một đoạn văn.'],
    ['Sổ kiểm kê alt text', 'alt-text-inventory', 'Ghi ảnh, mục đích và mô tả thay thế; đánh dấu ảnh trang trí và xuất bảng bàn giao.'],
    ['Nhật ký kiểm tra bàn phím', 'keyboard-audit-log', 'Ghi thứ tự focus thực tế, thao tác mắc kẹt và cách tái hiện cho từng trang được kiểm tra.'],
    ['Thử chủ đề phụ đề', 'caption-style-preview', 'Xem câu chữ mẫu trên nền do người dùng chọn; chỉnh độ tương phản, cỡ chữ và vùng an toàn.'],
    ['Thử tùy chọn giảm chuyển động', 'reduced-motion-gallery', 'Đối chiếu các mẫu chuyển động CSS cùng biến thể tĩnh và xuất đoạn CSS theo lựa chọn.'],
    ['Mô phỏng nhận biết màu', 'color-vision-preview', 'Xem bảng màu dưới các phép biến đổi mô phỏng, gắn nhãn và so sánh khả năng phân biệt.'],
    ['Soạn bảng HTML có chú thích', 'accessible-table-builder', 'Thiết kế caption, tiêu đề hàng cột và nhóm ô; xuất HTML có quan hệ header rõ ràng.'],
    ['Checklist ngôn ngữ rõ ràng', 'plain-language-review', 'Đánh dấu câu dài, thuật ngữ chưa giải thích và hành động chưa rõ; ghi bản sửa do người dùng viết.'],
    ['Sơ đồ điểm mốc trang', 'landmark-outline', 'Soạn cấu trúc header, nav, main và footer; xem cây landmark và phát hiện vùng thiếu tên.']
  ]],
  ['Thiết kế web', [
    ['Thang khoảng cách thiết kế', 'spacing-scale-studio', 'Tạo thang spacing từ bước gốc và tỷ lệ, xem dàn bố cục mẫu rồi xuất CSS variables.'],
    ['Chữ co giãn theo màn hình', 'fluid-type-designer', 'Chọn cỡ chữ ở hai chiều rộng, xem đường biến thiên và xuất biểu thức clamp có giới hạn.'],
    ['Bàn thiết kế bóng CSS', 'css-shadow-workbench', 'Chồng nhiều lớp bóng, thử trên nền sáng tối và xuất box-shadow kèm token.'],
    ['Phác hình border-radius', 'radius-sketchbook', 'Kéo bán kính từng góc, thử kích thước hộp và sao chép CSS cho hình mong muốn.'],
    ['Tạo họa tiết nền CSS', 'css-pattern-loom', 'Kết hợp gradient lặp, điều chỉnh nhịp và màu để tạo nền hình học không dùng ảnh.'],
    ['Quản lý manifest biểu tượng', 'icon-manifest-builder', 'Nhập biểu tượng người dùng sở hữu, gán tên và nhãn; xuất manifest cùng trang đối chiếu.'],
    ['Khung thử responsive', 'responsive-frame-desk', 'Dán HTML của mình vào iframe sandbox, xem nhiều khổ màn hình và lưu ghi chú lỗi bố cục.'],
    ['Duyệt SVG sprite', 'svg-sprite-browser', 'Mở sprite người dùng cung cấp, liệt kê symbol và xem mỗi biểu tượng với nhãn an toàn.'],
    ['Ánh xạ design token', 'design-token-mapper', 'Ghép token gốc với token ngữ nghĩa, tìm tham chiếu thiếu hoặc vòng lặp và xuất CSS hoặc JSON.'],
    ['Lưới dàn trang in', 'print-grid-generator', 'Đặt khổ giấy, bleed, lề và cột; xuất SVG lưới chuẩn kích thước để nhập vào phần mềm dàn trang.']
  ]],
  ['Mô phỏng & học tương tác', [
    ['Bước chạy thuật toán sắp xếp', 'sorting-steps-lab', 'Cho chạy từng bước bubble, insertion và merge sort; so sánh số lần đổi chỗ trên cùng dữ liệu.'],
    ['Máy trạng thái hữu hạn', 'state-machine-playground', 'Vẽ trạng thái và chuyển tiếp, nhập chuỗi sự kiện và xem trạng thái hiện tại sau từng bước.'],
    ['Mạch cổng logic', 'logic-gate-sandbox', 'Nối AND, OR và NOT thành mạch nhỏ; bật đầu vào và xem bảng chân trị.'],
    ['Vườn tự động tế bào', 'cellular-automata-garden', 'Vẽ ô ban đầu, chọn quy tắc, chạy từng thế hệ và xuất cấu hình để tái hiện.'],
    ['Mô phỏng túi xác suất', 'probability-bag-lab', 'Thêm các viên màu vào túi, lấy mẫu có hoặc không hoàn lại và so sánh tần suất quan sát.'],
    ['Biến hình tọa độ', 'geometry-transform-lab', 'Dịch, quay và đối xứng đa giác trên lưới; xem ma trận biến đổi cùng tọa độ trước sau.'],
    ['Thanh phân số tương tác', 'fraction-strips', 'Xếp các thanh phân số, tô phần bằng nhau và đối chiếu hai cách biểu diễn trên trục số.'],
    ['Tìm đường trên đồ thị', 'graph-path-explorer', 'Vẽ đồ thị nhỏ, đặt điểm đầu cuối và xem từng bước BFS, DFS hoặc Dijkstra với trọng số không âm.'],
    ['Máy ảo ngăn xếp nhỏ', 'stack-machine-lab', 'Viết chương trình bằng tập lệnh số học giới hạn, chạy từng bước và xem stack trong môi trường mô phỏng.'],
    ['Sân chơi cân bằng lực', 'balance-beam-simulator', 'Đặt vật có khối lượng ở các vị trí trên đòn bẩy và quan sát mô men cùng điều kiện cân bằng.']
  ]]
];
let sequence = 0;
export const ideas = groups.flatMap(([category, rows]) => rows.map(([title, slug, summary], index) => ({
  id: `IDEA-${String(++sequence).padStart(3, '0')}`, title, slug, category, summary,
  effort: index < 3 ? 'Nhỏ' : index < 7 ? 'Vừa' : 'Lớn',
  status: ['huytking-subtitle-studio', 'huytking-shot-planner', 'huytking-utm-builder', 'teleprompter-desk', 'broll-checklist', 'interview-cue-cards'].includes(slug) ? 'building' : 'backlog',
  batch: '2027-01-01', repo: null, website: null, verifiedAt: null
})));
