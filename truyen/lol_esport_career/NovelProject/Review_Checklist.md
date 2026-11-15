# QUY TRÌNH TỰ THẨM ĐỊNH CHẤT LƯỢNG 6 CHIỀU (REVIEW CHECKLIST)
> **Dự án:** Đường Giữa Tuyệt Đối: Biên Niên Sử Kugn (`lol_esport_career`)  
> **Quy chuẩn:** Self-supervised Review System (§9 `.agents/skills/light-novel-creator`)

---

## CHECKLIST BẮT BUỘC SAU MỖI CHƯƠNG

### 1. Chiều Văn phong & Thuật ngữ Esports
- [ ] Không chứa bất kỳ từ cấm convert/tiên hiệp/đô thị rác nào trong `Style_Profile.md`.
- [ ] Thuật ngữ LMHT chuẩn xác theo patch 2026–2027 (Full Fearless Draft, tướng Locke/Mel/Yunara/Zaahen, phép bổ trợ, thời gian hồi chiêu, đợt lính, Sâu Hư Không, Rồng, Atakhan).
- [ ] Chi tiết giác quan vật lý (âm thanh phím chuột, nhiệt độ phòng, ánh sáng, nhịp tim) và cảm xúc nén rõ nét.

### 2. Chiều Dòng thời gian & Xác thực Kép Tuổi / Luật Giải
- [ ] Đầu chương có dòng định vị thời gian tự nhiên bằng chữ in nghiêng, nối tiếp liền mạch với chương trước.
- [ ] Kiểm tra tuổi thật của Phạm Khánh (sinh `20-05-2010`) và các nhân vật:
  - Trước `20-05-2027`: Phạm Khánh **16 tuổi**, chỉ được thi đấu tại giải quốc nội/Academy (**VCS / Saigon MVK Academy**), **TUYỆT ĐỐI KHÔNG** đánh giải hạng 1 LCP hay quốc tế.
  - Từ `20-05-2027` trở đi: Phạm Khánh tròn **17 tuổi**, đủ điều kiện lên đội 1 **MVK Esports** thi đấu **LCP Split 2/3, MSI, Worlds**.
- [ ] Cấu trúc giải đấu khớp với hệ sinh thái 2027: Khởi đầu tại giải quốc nội (**VCS**) $\to$ **LCP Bracket Stage** $\to$ Quốc tế (**First Stand: All In 2027 [TQ], MSI 2027 [Valencia], Worlds 2027 [Nagoya & Seoul]**).

### 3. Chiều Tính nhất quán Nhân vật & Hệ thống
- [ ] Không OOC: Phạm Khánh quyết đoán, lạnh đầu nóng tay khi đi đường nhưng thực tế, không tự phụ mù quáng; Thùy Linh (Rumy) thông minh, hoạt ngôn, tinh tế và là chỗ dựa bình yên; SofM ít nói nhưng nhìn trận đấu ở tầm chiến lược vĩ mô.
- [ ] Hệ thống **KHÔNG** điều khiển tay hộ trên sân khấu — mọi pha xử lý trong trận thực tế đều do chính Phạm Khánh đánh, chỉ số tăng trưởng hợp lý theo quá trình khổ luyện.

### 4. Chiều Dung lượng & Nhịp độ
- [ ] Độ dài chương đạt chuẩn **3.500 – 4.500 từ tiếng Việt**.
- [ ] Cân bằng giữa cảnh đời thường/hậu trường và cảnh thi đấu/SoloQ căng thẳng.

### 5. Chiều Phục bút (Foreshadows)
- [ ] Đối chiếu tiến độ với `NovelProject/Foreshadows.md` (gieo mầm / củng cố / thu hồi).

### 6. Chiều Cập nhật Dữ liệu & Đồng bộ Web Reader
- [ ] Cập nhật vùng 🔄 Thuộc tính biến động (chỉ số, mastery, quan hệ, tuổi) trong `Characters/*.md`.
- [ ] Thêm nhật ký chương vào `NovelProject/Timeline.md`.
- [ ] Lưu tệp chương `chapters/chuong_XX.md` và đồng bộ `data/chapters.json` + `js/chapters-data.js`.
- [ ] Kiểm tra cú pháp JSON/JS sạch lỗi trước khi kết thúc.
