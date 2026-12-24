# Thiết kế giao diện

## 1. Ý tưởng: phiên chợ đêm của hội học giả

Không phải hầm ngục với kiếm và rồng. Đây là khu chợ sách trong một thư viện cổ, mở về đêm: gỗ sẫm, da thuộc, giấy da, sáp niêm phong, ánh nến. Mỗi cuốn giáo trình là một cổ vật có lai lịch.

**Nguyên tắc:** chất RPG nằm ở khung, chất liệu, chuyển động. Chữ trên nút và biểu mẫu vẫn là tiếng Việt thường, để người mới hiểu ngay.

| Khái niệm | Hình ảnh | Chữ hiển thị |
|---|---|---|
| Tin bán | Tấm thẻ giấy da, góc bịt đồng | Tên sách, giá |
| Tình trạng 1–5 | Hàng 5 viên ngọc | "Khá (3/5)" |
| Cần mua | Bảng cáo thị ghim đinh | "Cần mua" |
| Có tin khớp | Thư niêm sáp | "Có sách bạn cần" |
| Đơn đã duyệt | Dấu sáp đỏ đóng xuống | "Đã duyệt" |
| Tin được đẩy | Ánh nến quanh thẻ | "Được đẩy" |
| Khoa/môn | Gáy sách trên kệ | Mã môn, tên môn |

## 2. Chữ

Font phải có đủ dấu tiếng Việt. **Không dùng Cinzel, MedievalSharp, Almendra**: các font này không có bộ ký tự tiếng Việt trên Google Fonts, chữ sẽ vỡ dấu.

| Vai trò | Font | Dùng cho |
|---|---|---|
| Chủ đạo | **Grenze Gotisch** (variable 100–900) | Tiêu đề từ 28px trở lên, mã môn cỡ lớn |
| Nội dung | **Alegreya** (variable 400–900) | Văn bản, nút, biểu mẫu, giá |

- Nạp bằng `next/font/google`, `subsets: ['vietnamese', 'latin']`.
- Tương phản mạnh: Grenze Gotisch 800–900 đi với 200 trong cùng tiêu đề; Alegreya 400 với 800.
- Tỷ lệ cỡ chữ từ 3x: thân 17px, tiêu đề trang 56–88px (mobile 44px).
- Không dùng Grenze Gotisch cho đoạn văn, nhãn biểu mẫu hay chữ dưới 28px. Không viết hoa toàn bộ bằng font này.
- Giá dùng Alegreya 800, `font-variant-numeric: lining-nums tabular-nums`.

## 3. Màu

```css
:root {
  --night:     #14201C;  /* nền chính, xanh rêu gần đen */
  --leather:   #24352D;  /* thanh điều hướng, khung */
  --parchment: #E6D3A8;  /* mặt thẻ */
  --vellum:    #F2E6C6;  /* ô nhập liệu */
  --ink:       #26170F;  /* chữ trên giấy */
  --wax:       #8E1B25;  /* hành động chính, dấu sáp */
  --brass:     #CF9B3F;  /* viền, chữ nhấn trên nền tối */
  --verdigris: #255748;  /* thành công */
}
```

Xanh rêu chiếm phần lớn, giấy da là mặt nội dung, đỏ sáp chỉ dành cho hành động chính. Không dùng `--brass` làm màu chữ trên giấy da vì tương phản thấp.

## 4. Chất liệu

- **Nền:** nhiều lớp radial-gradient như ánh nến hắt từ góc, thêm họa tiết hình học mờ và nhiễu hạt SVG.
- **Giấy da:** gradient loang không đều, mép sẫm bằng inset shadow, viền hơi xơ bằng SVG filter hoặc mask.
- **Khung:** viền kép và họa tiết góc bằng SVG tự vẽ. Chỉ dùng khung cầu kỳ cho hero, thẻ nổi bật, hộp thoại quan trọng; danh sách dùng khung đơn giản.
- Mọi hình đều tự vẽ bằng CSS/SVG. Không lấy tài nguyên hay nhân vật từ game có sẵn.

## 5. Bố cục

- **Trang chủ:** một kệ sách thật sự chiếm màn hình đầu. Mỗi môn là một gáy sách dựng đứng, chiều cao và màu khác nhau, có mã môn. Di chuột hoặc chạm thì sách nghiêng ra; bấm vào để mở trang môn. Ô tìm kiếm đặt trên thanh kệ. Không làm hero kiểu tiêu đề + hai nút + ba thẻ tính năng.
- **Trang môn:** thẻ không đều cỡ, tin được đẩy lớn hơn.
- **Chi tiết sách:** như trang sách mở. Trái là ảnh, phải là thông tin và nút "Giữ sách".
- **Cần mua:** bảng gỗ, các tờ cáo thị xoay nhẹ ±1,5°.
- **Đơn:** tiến trình là tuyến đường trên bản đồ: Gửi yêu cầu → Đã duyệt → Đã nhận.
- **Mobile 375px:** kệ sách cuộn ngang, thanh điều hướng dưới cùng. Admin và biểu mẫu dùng giao diện tiết chế.

## 6. Chuyển động

Hai khoảnh khắc chính, còn lại để yên:
1. **Mở trang chủ:** nến sáng dần, sách lần lượt trượt vào kệ (`animation-delay` cách 40ms, tổng dưới 1,2 giây).
2. **Duyệt đơn:** dấu sáp đóng xuống, giấy rung nhẹ.

Ưu tiên CSS; dùng Motion cho dấu sáp và hộp thoại. Chỉ animate `transform` và `opacity`. Tôn trọng `prefers-reduced-motion`.

## 7. Điều kiện nghiệm thu

- Tương phản chữ tối thiểu 4.5:1; vùng chạm tối thiểu 44px; focus bàn phím nhìn thấy rõ.
- Trạng thái không chỉ thể hiện bằng màu.
- Có đủ trạng thái: đang tải, trống, lỗi. Trạng thái trống phải chỉ việc tiếp theo, ví dụ "Chưa có ai bán cuốn này. Đăng tin cần mua để được báo khi có."
- Kiểm tra dấu tiếng Việt với chuỗi: "Nguyễn Thưởng, Kỹ thuật Nghiệp vụ, Ưu đãi, Đường".
- Không cuộn ngang ngoài ý muốn ở 375px.

## 8. Yêu cầu gốc của chủ dự án

Các mục trên đã cụ thể hóa những yêu cầu này. Khi mục trên chưa nói tới, theo phần dưới.

**Typography:** Typography instantly signals quality. Never use Inter, Roboto, Open Sans, Lato, default system fonts. High contrast = interesting. Use weight extremes (100/200 vs 800/900) and size jumps of 3x+. Pick one distinctive font, use it decisively. Load from Google Fonts.

**Theme, always RPG:** fantasy-inspired palettes with rich, dramatic tones; ornate borders and decorative frames; parchment textures, leather-bound styling, weathered materials; epic, adventurous atmosphere with dramatic lighting; medieval-inspired serif typography with embellished headers.

**Aesthetics:** avoid the generic "AI slop" look. Commit to a cohesive aesthetic with CSS variables; dominant colors with sharp accents. Prefer CSS-only motion, use Motion for React; one well-orchestrated page load with staggered reveals beats scattered micro-interactions. Create atmosphere with layered gradients, geometric patterns, contextual effects. Avoid overused fonts (including Space Grotesk), purple gradients on white, predictable layouts, cookie-cutter components. Make unexpected choices that feel designed for the context.
