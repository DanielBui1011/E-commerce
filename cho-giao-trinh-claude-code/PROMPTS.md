# Prompt cho Claude Code

Dán từng prompt theo thứ tự. Xong một giai đoạn, xem PR, merge, gõ `/clear`, rồi sang giai đoạn sau.

## Phần bạn tự làm trước

1. Tạo repo GitHub trống, clone về máy. Chép `CLAUDE.md`, `PROMPTS.md` và thư mục `docs/` vào.
2. Tạo project tại Firebase Console, bật Authentication (Google), Firestore, Storage. **Chọn kỹ region Firestore vì không đổi được.**
3. Nâng project lên gói Blaze (cần thẻ thanh toán) và **đặt cảnh báo ngân sách** trong Google Cloud Billing. Cảnh báo chỉ gửi email, không tự chặn chi phí.
4. Cài Node.js 22 trở lên và Java (cho Firebase Emulator). Chạy `npx firebase-tools login`.
5. Chuẩn bị `data/courses.csv` (code,name,faculty) và `data/books.csv` (title,author,year,coverPrice,courseCodes) cho 10–15 môn, lấy từ đề cương thật.

---

## Giai đoạn 1: Khung dự án

```
Đọc CLAUDE.md, docs/BACKEND.md, docs/DESIGN.md. Trình bày kế hoạch ngắn và hỏi tôi những điểm mâu thuẫn trước khi code.

Sau khi tôi đồng ý, làm giai đoạn 1 trên nhánh feat/setup:
- Khởi tạo Next.js, TypeScript strict, Tailwind, lint, typecheck, test
- Cấu hình Firebase client/admin, Emulator, firestore.rules, storage.rules, apphosting.yaml, .env.example, .gitignore
- Khai báo font, biến màu, các component nền: Parchment, OrnateFrame, WaxButton, GemRating, BookSpine
- Trang /kitchen-sink hiển thị mọi component và chuỗi thử dấu tiếng Việt
Chưa làm tính năng. Chụp màn hình /kitchen-sink ở 375px và 1280px để tự kiểm tra, rồi mở PR.
```

**Sau khi merge, deploy ngay:** Firebase Console → App Hosting → Create backend → kết nối repo, nhánh `main`. Lỗi deploy sửa lúc này dễ hơn nhiều so với cuối dự án.

## Giai đoạn 2: Đăng nhập và dữ liệu gốc

```
Làm trên nhánh feat/auth-seed theo docs/BACKEND.md mục 2, 7, 8:
- Đăng nhập Google, session cookie, đăng xuất, trang hồ sơ và thông tin liên hệ
- Hàm dùng chung: requireUser (kiểm tra cả isLocked), requireAdmin
- scripts/seed.ts đọc data/*.csv, chạy lại nhiều lần không tạo trùng, mặc định chỉ ghi vào Emulator
- scripts/set-admin.ts
- Test rules và test tài khoản bị khóa
Mở PR.
```

## Giai đoạn 3: Đăng bán và tìm kiếm

```
Làm trên nhánh feat/listings:
- Trang chủ kệ sách theo docs/DESIGN.md mục 5, tìm môn không dấu
- Trang môn, trang chi tiết, form đăng bán có tải ảnh, gợi ý giá, ô cam kết sách gốc
- searchListings, createListing, updateListing, hideListing, suggestPrice, reportListing
- firestore.indexes.json
Test logic giá, kiểm tra quyền và đường dẫn ảnh. Mở PR.
```

## Giai đoạn 4: Đặt giữ sách

```
Làm trên nhánh feat/orders theo docs/BACKEND.md mục 3 và 4:
- requestOrder, acceptOrder, declineOrder, completeOrder, cancelOrder, tất cả dùng transaction
- Trang danh sách đơn và chi tiết đơn, hiệu ứng dấu sáp khi duyệt
- Cloud Function expireOrders
Viết test 1, 2, 3, 4, 6 ở mục 10 TRƯỚC, xác nhận chúng thất bại, rồi mới viết code. Mở PR.
```

## Giai đoạn 5: Cần mua và tự ghép

```
Làm trên nhánh feat/matching:
- createWant, trang bảng cáo thị, đóng tin cần mua
- Cloud Function matchWants với ID thông báo cố định
- Chuông thông báo cập nhật trực tiếp, trang thông báo, đánh dấu đã đọc qua server
Test 5 ở mục 10. Mở PR.
```

**Deploy rules, indexes và functions:** sau giai đoạn 4 và 5, chạy
`npx firebase-tools deploy --only firestore,storage,functions --project <PROJECT_ID>`.
App Hosting chỉ tự deploy phần web.

## Giai đoạn 6: Admin, đẩy tin, đánh giá

```
Làm trên nhánh feat/admin:
- Admin: môn, sách, báo cáo, khóa tài khoản, 4 số liệu ở docs/BACKEND.md mục 9
- boostListing thanh toán mô phỏng, có nhãn "mô phỏng"
- createReview và trang người bán
Mở PR.
```

## Giai đoạn 7: Rà soát trước khi nộp

```
Không thêm tính năng. Rà soát trên nhánh chore/release:
- Đủ 8 test ở docs/BACKEND.md mục 10
- Từng Server Action: kiểm tra đăng nhập, quyền, validate. Lập bảng kết quả
- Từng điều kiện ở docs/DESIGN.md mục 7, chụp mọi trang ở 375px và 1280px
- Chạy trọn luồng với 2 tài khoản: cần mua → đăng bán → nhận thông báo → giữ → duyệt → hoàn tất
- Tìm secret bị commit nhầm trong lịch sử git
- README: giới thiệu, sơ đồ kiến trúc, cách chạy local, cách deploy
Sửa lỗi tìm được, liệt kê phần chưa kiểm tra được. Mở PR.
```

---

Thiếu thời gian thì bỏ giai đoạn 6 trước, chỉ giữ phần ẩn tin của admin. Đừng bỏ giai đoạn 5 vì đó là điểm khác biệt của dự án.
