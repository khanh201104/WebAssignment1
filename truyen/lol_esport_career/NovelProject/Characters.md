# DANH MỤC NHÂN VẬT & SƠ ĐỒ QUAN HỆ (CHARACTERS MASTER INDEX)
> **Dự án:** Đường Giữa Tuyệt Đối: Biên Niên Sử Kugn (`lol_esport_career`)  
> **Cập nhật lần cuối:** Sau Chương 2  
> **Cơ sở dữ liệu thẻ độc lập:** `/NovelProject/Characters/*.md`

---

## 1. BẢNG TỔNG HỢP DANH MỤC NHÂN VẬT

| Mã thẻ | Tên / IGN | Thân phận / Vai trò | Tổ chức / Đội tuyển | Quan hệ với Nam chính | Trạng thái hiện tại | Thẻ chi tiết |
|---|---|---|---|---|---|---|
| **CHR-001** | **Phạm "Kugn" Khánh** | Nam chính / Mid Laner 16 tuổi | Thực tập sinh **MVK Academy** | Bản thân | Đã nhận đề nghị hợp đồng thực tập sinh MVK.A; đang bước vào đêm đầu tiên trong Phòng Tập Mô Phỏng đối đầu bóng Chovy | [Xem thẻ](Characters/001_Pham_Khanh_Kugn.md) |
| **CHR-002** | **Trần "Rumy" Thùy Linh** | Nữ chính / Thanh mai trúc mã / Mỏ neo đời thường | Học sinh lớp 11 chuyên Anh | Bạn thân từ nhỏ / Mỏ neo tinh thần (94/100) | Ở nhà sát vách, phụ Khánh giữ hồ sơ học tập & dịch tin tức Esports quốc tế | [Xem thẻ](Characters/002_Thuy_Linh_Rumy.md) |
| **CHR-003** | **Lê "SofM" Quang Duy** | Co-owner & HLV Trưởng | MVK Esports | Người thầy / Người dẫn dắt chiến lược | Theo dõi Tryout từ Gaming House, đặt kỳ vọng về tiềm năng của Kugn | [Xem thẻ](Characters/003_Le_Quang_Duy_SofM.md) |
| **CHR-004** | **Đặng "BigKoro" Ngọc Tài** | HLV Trưởng đội trẻ | Saigon MVK Academy | HLV trực tiếp chấm Tryout | Vừa gọi điện mời Khánh tới trụ sở Lakeview City | [Xem thẻ](Characters/004_Dang_Ngoc_Tai_BigKoro.md) |
| **CHR-005** | **Bùi Phan "NPC" Thành Nhân** | Đi rừng (Jungle) | Saigon MVK Academy | Đồng đội ghép Tryout / Đàn anh | Ấn tượng với áp lực Mid–Jungle khi đánh cùng Khánh | [Xem thẻ](Characters/005_Bui_Phan_Thanh_Nhan_NPC.md) |
| **CHR-006** | **Võ "Chika" Lê Nhân** | Mid Laner đội hình chính | MVK Esports (Đội 1) | Đàn anh cùng vị trí / Mục tiêu cạnh tranh sau sinh nhật 17 tuổi | Vừa đấu tập trực diện tầng 2 với Kugn, thắng áp đảo kèo Orianna vs Yone nhưng ghi nhận tố chất cậu em 16 tuổi | [Xem thẻ](Characters/006_Vo_Le_Nhan_Chika.md) |

---

## 2. SƠ ĐỒ MẠNG LƯỚI QUAN HỆ (RELATIONSHIP GRAPH)

```mermaid
graph TD
    subgraph DOI_THUONG["Hẻm Nhỏ TP.HCM (Mỏ Neo Cảm Xúc)"]
        K["Phạm 'Kugn' Khánh<br/>(16 tuổi / Mid Laner)"]
        L["Trần 'Rumy' Thùy Linh<br/>(16 tuổi / Bạn thân lớp chuyên Anh)"]
        K <-->|Thanh mai trúc mã / Động lực| L
    end

    subgraph MVK_ACADEMY["Saigon MVK Academy (Đương kim Vô địch VCS 2026)"]
        BK["Đặng 'BigKoro' Ngọc Tài<br/>(HLV Trưởng Academy)"]
        RO["Lê 'RonOP' Thiên Hàn<br/>(HLV Academy)"]
        NPC["Bùi Phan 'NPC' Thành Nhân<br/>(Jungle)"]
        ST["Lê 'Steller' Quang Bình<br/>(Top)"]
        HY["Phan Hoàng 'Hy' Huy<br/>(Mid)"]
        NU["Lê 'Nuna' Quốc Anh & Callian<br/>(Bot Duo)"]

        BK -->|Chấm Tryout & Tuyển mộ| K
        RO -->|Huấn luyện| K
        NPC <-->|Mid - Jungle Duo| K
        HY -.->|Cạnh tranh suất Mid chính thức| K
    end

    subgraph MVK_MAIN["MVK Esports (Đội 1 — LCP / Worlds 2026 Seed 3)"]
        SOFM["Lê 'SofM' Quang Duy<br/>(Co-owner & Head Coach)"]
        CHIKA["Võ 'Chika' Lê Nhân<br/>(Mid Đội 1)"]
        KRATOS["Kratos / Gury / Harky / SiuLoong"]

        SOFM -->|Giám sát chiến lược| BK
        SOFM -.->|Quan sát tiềm năng| K
        CHIKA -.->|Đàn anh & Đích đến tuổi 17| K
    end
```

---

## 3. NGUYÊN TẮC QUẢN LÝ NHÂN VẬT BẮT BUỘC (§13 SKILL)
1. **Trước mỗi chương**: Bắt buộc đọc thẻ nhân vật trong `Characters/*.md` của tất cả những ai xuất hiện.
2. **Sau mỗi chương**: Cập nhật chính xác vùng 🔄 Thuộc tính biến động (tuổi, chỉ số Hệ thống, Champion Mastery, tình trạng hảo cảm, đội hình).
3. **Bổ sung nhân vật mới**: Khi các tuyển thủ đội 1 MVK (Kratos, Gury, Harky, SiuLoong), thành viên còn lại của MVK.A (Steller, Umi, Hy, Seany, Nuna, Callian, RonOP) hoặc đối thủ (TSW, GAM, SGW, BLG, Gen.G, T1) xuất hiện sâu trong mạch truyện, tạo thẻ riêng cho họ trong `Characters/`.
