# Sổ Tay Bảo Vệ TV3 — SmartRoom Mini (IT4735)

Trang web sách tương tác đóng gói **100% ngoại tuyến** (không cần server, không chứa mật khẩu/token/khóa riêng) giúp ôn tập nhanh toàn bộ chi tiết kỹ thuật, mã nguồn, bảo mật, kiểm thử và mối liên kết 4 thành viên của **TV3 (PM, Backend Docker/ThingsBoard, Bảo mật & QA)**.

## Cách mở

Chỉ cần nhấp đúp mở tệp **`index.html`** bằng bất kỳ trình duyệt hiện đại nào (Chrome, Edge, Firefox).

## Cấu trúc thư mục `Baove/`

- `index.html` — Khung sách tương tác 11 chương + Tìm kiếm toàn văn (`Ctrl+K`) + Lightbox + Popover thuật ngữ
- `css/styles.css` — Giao diện Paper Light (mặc định, dịu mắt) & Night Slate Dark + Chế độ **Ôn gấp (`⚡`)**
- `js/data.js` — Cơ sở dữ liệu có cấu trúc trích trực tiếp từ mã nguồn dự án (26 file, 28 Flashcards, 12 Quiz, 18 thuật ngữ — đã ẩn toàn bộ bí mật)
- `js/deep_dive.js` — Dữ liệu chuyên sâu cho **API Deep-Dive** (4 loại token, mô phỏng RBAC, 18 endpoint, 9/9 Postman + `curl`, 8 Q&A API) & **Giải phẫu mã nguồn** (15 file cốt lõi có tên hàm, số dòng thật, pipeline & 3 Q&A/file)
- `js/diagrams.js` — Sơ đồ SVG tương tác & trình mô phỏng (Kiến trúc 4 lớp, TLS Handshake, Rule Chain 18 node Live Sandbox, Bản đồ phụ thuộc mã nguồn, Biểu đồ tuần tự Two-Way RPC, Biểu đồ API/Backoff/Burst, Máy tính Độ nhạy Kinh tế 5 năm)
- `js/app.js` — Điều hướng, lưu tiến độ bằng `localStorage`, Flashcards 3D, Quiz 12 câu, Đồng hồ kịch bản 2:30
- `assets/` — 15 ảnh minh chứng thật (`m1_01` → `m4_02`, `so_do_mach_wokwi.png`, và 3 ảnh mạch thật/WebApp split-screen)

## Lưu ý bảo mật

Thư mục này **KHÔNG** sao chép `.env`, `.env.runtime`, `AUTH.md`, `*.key`, `secrets.h` hay bất kỳ token/mật khẩu thật nào. Có thể yên tâm chiếu trực tiếp trước giảng viên và hội đồng!
