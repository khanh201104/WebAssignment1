# QUY TRÌNH TỰ THẨM ĐỊNH CHẤT LƯỢNG 6 CHIỀU (REVIEW CHECKLIST)
> **Dự án:** Đường Giữa Tuyệt Đối: Biên Niên Sử Kugn (`lol_esport_career`)  
> **Quy chuẩn:** Self-supervised Review System (§9 `.agents/skills/light-novel-creator`)

---

## CHECKLIST BẮT BUỘC SAU MỖI CHƯƠNG

### 1. Chiều Văn phong Tiểu thuyết & Thuật ngữ Esports
- [ ] **Không bị cứng/khô như báo cáo:** Tuyệt đối không liệt kê diễn biến trận đấu kiểu đồng hồ bấm giờ (*"Phút 1... Phút 4... Phút 9..."*) và không nhồi thông tin giải đấu/đội hình vào đầu chương hay lời thoại gượng gạo.
- [ ] Không chứa từ cấm convert/tiên hiệp/đô thị rác trong `Style_Profile.md`.
- [ ] Thuật ngữ LMHT chuẩn xác theo mùa 2026–2027: lính ra **0:30**, **Nhiệm Vụ Vai Trò Đường Giữa (Role Quest)**, **Crystalline Overgrowth**, **Baron 20:00**, **Sâu Hư Không**, **Full Fearless Draft**, **không nhắc tới Atakhan hay Chuỗi Sức Mạnh đã bị xóa**.
- [ ] **Đa dạng hóa bể tướng:** Các trận đấu và kèo luyện tập sử dụng phong phú các vị tướng (không lặp lại quanh quẩn mỗi 2–3 tướng quen).
- [ ] Chi tiết giác quan vật lý và cảm xúc nén rõ nét.

### 2. Chiều Dòng thời gian & Xác thực Kép Tuổi / Luật Giải
- [ ] Đầu chương có dòng định vị thời gian tự nhiên bằng chữ in nghiêng, nối tiếp liền mạch với chương trước.
- [ ] Kiểm tra tuổi thật của Phạm Khánh (sinh `20-05-2010`) và Trần Thùy Linh (sinh `14-08-2010`):
  - Trước `20-05-2027`: Phạm Khánh **16 tuổi**, chỉ đánh giải quốc nội/Academy (**VCS / Saigon MVK Academy**), **TUYỆT ĐỐI KHÔNG** đánh giải hạng 1 LCP hay quốc tế.
  - Từ `20-05-2027` trở đi: Phạm Khánh tròn **17 tuổi**, đủ điều kiện lên đội 1 **MVK Esports** thi đấu **LCP Split 2/3, MSI, Worlds**.
  - Trong toàn bộ **Arc 1–3 (tuổi 16–17)**: Thùy Linh (`Rumy`) chỉ là **học sinh lớp 11–12 / bạn thân thanh mai trúc mã**, **TUYỆT ĐỐI KHÔNG** đi làm MC hay tác nghiệp truyền hình chính thức.
- [ ] Cấu trúc giải đấu khớp hệ sinh thái 2027: Khởi đầu quốc nội (**VCS**) $\to$ **LCP Bracket Stage** $\to$ Quốc tế (**First Stand: All In 2027 [TQ], MSI 2027 [Valencia — MVK Seed 2 thua Play-In 1–3], Worlds 2027 [Nagoya Swiss $\to$ Suwon Tứ kết thua 2–3]**).

### 3. Chiều Tính nhất quán Nhân vật & Hệ thống
- [ ] Không OOC: Phạm Khánh quyết đoán, lạnh đầu khi đi đường nhưng biết lắng nghe và sửa sai; Thùy Linh tinh tế, tự nhiên, là mỏ neo đời thường; SofM sắc lạnh nhưng thực tế.
- [ ] Hệ thống **KHÔNG** điều khiển tay hộ trên sân khấu — không show bảng stat dài dòng cắt ngang cao trào truyện.

### 4. Chiều Dung lượng & Nhịp độ
- [ ] Độ dài chương đạt chuẩn **3.500 – 4.500 từ tiếng Việt**.
- [ ] Cân bằng giữa nhịp sống Sài Gòn/Gaming House và các pha giao tranh zoom sâu giàu tính điện ảnh.

### 5. Chiều Phục bút (Foreshadows)
- [ ] Đối chiếu tiến độ với `NovelProject/Foreshadows.md`.

### 6. Chiều Cập nhật Dữ liệu & Đồng bộ Web Reader
- [ ] Cập nhật vùng 🔄 Thuộc tính biến động trong `Characters/*.md`.
- [ ] Thêm nhật ký chương vào `NovelProject/Timeline.md`.
- [ ] Lưu `chapters/chuong_XX.md`, tạo `data/chapters/chapXX.json`, chạy `node truyen/scripts/build_novels.mjs` (đồng bộ `data/index.json`, `js/novel-index.js`, `js/chapters/chapXX.js`, `chapXX/index.html`) sạch Markdown thô, cập nhật số chương trên `truyen/index.html` và kiểm tra cú pháp JSON/JS.
- [ ] **GitHub Auto-Push:** Sau khi kiểm tra đạt mọi tiêu chí, chủ động `git commit` và `git push origin main` cho các tệp thuộc bộ truyện mà không cần hỏi xác nhận lại.
