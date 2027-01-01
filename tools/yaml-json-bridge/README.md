# Chuyển YAML và JSON

Chuyển cấu hình giữa hai định dạng, chỉ vị trí lỗi và giữ rõ các khác biệt về kiểu dữ liệu.

Chạy trong trình duyệt, xử lý tại thiết bị. Biểu mẫu có dữ liệu minh họa có thể sửa, tự lưu riêng cho công cụ, sao lưu/khôi phục JSON và xuất kết quả. Xem kết quả trước khi sử dụng.

YAML 1.2: thư viện yaml 2.9.1, ISC, ESM bundle tại vendor/yaml.mjs (esbuild 0.28.2); giấy phép tại vendor/package/LICENSE. Không hỗ trợ chuyển các kiểu ngoài JSON (NaN, Infinity, Set, tham chiếu vòng); lỗi được thông báo.
