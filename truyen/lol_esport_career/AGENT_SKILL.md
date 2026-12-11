# QUY CHUẨN HOẠT ĐỘNG & BỘ KỸ NĂNG AGENT (AGENT SKILL & CONSTRAINTS)
> **Áp dụng cho dự án:** Đường Giữa Tuyệt Đối: Biên Niên Sử Kugn (`truyen/lol_esport_career/`)  
> **Khung kiến trúc:** Chuẩn hóa theo hệ thống 13 phân hệ của `.agents/skills/light-novel-creator`.

---

## 1. PHẠM VI HOẠT ĐỘNG & BẢO TOÀN DỮ LIỆU
* **Giới hạn thư mục:** Mọi thao tác đọc, viết chương, cập nhật thẻ nhân vật và dữ liệu Web Reader diễn ra trong `truyen/lol_esport_career/` (và cập nhật số chương mới nhất trên `truyen/index.html` nếu cần).
* **Bảo toàn giao diện Web:** Không làm hỏng giao diện đọc truyện Sepia/Light/Dark, thanh dock, mục lục, bookmark và bình luận trong `truyen/lol_esport_career/index.html`.

---

## 2. KIẾN TRÚC THƯ MỤC `lol_esport_career/`

```
truyen/lol_esport_career/
├── NovelProject/
│   ├── Characters/                  # Thẻ nhân vật 2 vùng (🔒 Cố định & 🔄 Biến động)
│   ├── Characters.md                # Master Index & Sơ đồ quan hệ
│   ├── Timeline.md                  # Dòng thời gian & Xác thực kép tuổi (16 vs 17)
│   ├── LoL_Esports_Reference.md     # Dữ liệu giải đấu, đội hình thật, patch 2026-2027
│   ├── World.md                     # Thế giới song song & Quy tắc Hệ thống Mô phỏng
│   ├── Settings.md                  # Không gian TP.HCM, Lakeview City, VPS Arena, Worlds
│   ├── Factions.md                  # Cục diện MVK, TSW, GAM, SGW, CFO, BLG, Gen.G, T1
│   ├── Foreshadows.md               # Bảng theo dõi phục bút
│   ├── Style_Profile.md             # Hồ sơ văn phong & từ cấm
│   └── Review_Checklist.md          # Checklist tự thẩm định 6 chiều
├── chapters/                        # Bản thảo markdown từng chương (chuong_01.md -> ...)
├── chap1/ ... chapXX/               # Trang đọc tĩnh theo URL /chapXX (sinh bởi truyen/scripts/build_novels.mjs)
├── data/
│   ├── index.json                   # Metadata truyện & danh sách chương
│   └── chapters/chapXX.json         # Dữ liệu JSON từng chương
├── js/
│   ├── novel-index.js               # Fallback metadata (window.__NOVEL_INDEX__)
│   ├── chapters/chapXX.js           # Fallback từng chương (window.__NOVEL_CHAPTERS__)
│   └── app.js & publish.js          # Logic Web Reader (namespace localStorage: lolesport_*)
├── css/style.css                    # Stylesheet Web Reader
├── assets/images/                   # Ảnh minh họa / bìa truyện
├── index.html                       # Ứng dụng Web Reader
├── LOL_README.md                    # Story Bible & Master Outline
└── AGENT_SKILL.md                   # Tài liệu quy chuẩn này
```

---

## 3. CỔNG KIỂM SOÁT BẮT BUỘC TRƯỚC VÀ SAU KHI VIẾT CHƯƠNG

### 3.1. Pre-write Gate (Trước khi viết chương mới)
1. Đọc phần kết chương liền trước (`chapters/chuong_XX-1.md`).
2. Đọc `NovelProject/Timeline.md` để chốt ngày tháng, tuổi chính xác của Phạm Khánh (`20-05-2010`) và Thùy Linh (`14-08-2010`).
3. Đọc thẻ `NovelProject/Characters/*.md` của các nhân vật xuất hiện (kiểm tra bảng chỉ số 6 chiều, Điểm Rèn Luyện, Champion Mastery và quan hệ).
4. Đối chiếu `NovelProject/LoL_Esports_Reference.md` để bảo đảm đúng thể thức giải đấu 2027, tên thật đội tuyển/tuyển thủ và luật độ tuổi (16 tuổi đánh VCS; từ `20-05-2027` tròn 17 tuổi mới đánh LCP/Quốc tế).

### 3.2. Post-write Gate (Sau khi viết xong chương)
Chạy `NovelProject/Review_Checklist.md` đủ 6 chiều:
1. Quét từ cấm convert/tiên hiệp, bảo đảm thuật ngữ LMHT chuẩn xác.
2. Kiểm tra tính liền mạch thời gian và quy định độ tuổi.
3. Kiểm tra tính nhất quán nhân vật & nguyên tắc Hệ thống không đánh hộ.
4. Bảo đảm dung lượng **3.500 – 4.500 từ tiếng Việt**.
5. Cập nhật `NovelProject/Characters/*.md`, `Timeline.md`, `Foreshadows.md`.
6. Đồng bộ `chapters/chuong_XX.md` $\to$ `data/chapters/chapXX.json` $\to$ chạy `node truyen/scripts/build_novels.mjs` để cập nhật `data/index.json`, `js/novel-index.js`, `js/chapters/chapXX.js` và `chapXX/index.html`, cập nhật số chương trên `truyen/index.html` và kiểm tra cú pháp JSON/JS.
7. **Tự động Commit & Push GitHub:** Ngay sau khi hoàn tất viết/sửa chương và kiểm tra đồng bộ Web Reader đạt chuẩn, tự động `git add` (giới hạn trong `truyen/lol_esport_career/` và các tệp cập nhật liên quan ở `truyen/`), `git commit` và `git push origin main` luôn không cần hỏi lại người dùng.
