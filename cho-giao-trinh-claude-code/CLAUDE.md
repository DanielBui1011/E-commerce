# Chợ giáo trình cũ FTU

Web C2C cho sinh viên Đại học Ngoại thương mua bán giáo trình cũ theo **mã môn**. Dự án môn Thương mại điện tử.
Điểm khác biệt: người mua đăng "cần mua", hệ thống **tự báo** khi có tin bán khớp.

Đọc trước khi code:
- `docs/BACKEND.md`: dữ liệu, luồng, hàm, phân quyền
- `docs/DESIGN.md`: giao diện RPG, bắt buộc tuân theo

## Phạm vi
- KHÔNG làm: giữ tiền hộ, giao hàng, chat trong web, ứng dụng di động.
- Người mua gặp người bán tại trường và trả tiền trực tiếp.
- Phí đẩy tin là thanh toán **mô phỏng**, giao diện phải ghi rõ chữ "mô phỏng".

## Stack
- Next.js (App Router), TypeScript strict, Tailwind CSS, Motion, Zod, react-hook-form
- Firebase Auth (Google), Cloud Firestore, Cloud Storage
- Cloud Functions 2nd gen: chỉ 2 hàm nền trong `functions/`
- Chạy trên Firebase App Hosting (nền Cloud Run của Google Cloud), tự deploy khi push nhánh `main` trên GitHub
- Node.js 22 trở lên, npm, luôn commit `package-lock.json`
- Trước khi chốt phiên bản Next.js, xem bảng hỗ trợ tại https://firebase.google.com/docs/app-hosting/frameworks-tooling và chọn bản có trạng thái "active", không chọn "preview"

## Cấu trúc
```
src/app/                 routes
src/components/          UI
src/server/              logic nghiệp vụ, chỉ chạy ở server (import "server-only")
src/lib/firebase/        client.ts, admin.ts
src/lib/schemas/         Zod, dùng chung client và server
functions/               matchWants, expireOrders
data/                    courses.csv, books.csv
scripts/seed.ts
tests/
firestore.rules  firestore.indexes.json  storage.rules  apphosting.yaml
```

## Quy tắc bắt buộc
1. Mọi thao tác đọc/ghi Firestore đi qua server bằng Admin SDK. Ngoại lệ duy nhất: client được lắng nghe `notifications` của chính mình.
2. Admin SDK bỏ qua Security Rules. Vì vậy **mỗi hàm server phải tự kiểm tra** đăng nhập, quyền sở hữu, tài khoản bị khóa.
3. Đổi trạng thái đơn và tin đăng luôn nằm trong **một transaction**.
4. Không tin giá, trạng thái, userId từ client. Lấy userId từ session, giá từ Firestore.
5. Không trả SĐT/Zalo ra ngoài, trừ hai bên của đơn đã được duyệt.
6. Không commit secret hay file service account JSON. Trên App Hosting và Functions dùng Application Default Credentials. Local dùng Emulator.
7. Không tự chạy seed, xóa dữ liệu hay deploy rules lên project thật khi chưa hỏi tôi.
8. Giao diện hoàn toàn bằng tiếng Việt, mobile-first, kiểm tra ở 375px. Tiền dạng `45.000đ`. Múi giờ `Asia/Ho_Chi_Minh`.

## Quy trình
- Mỗi giai đoạn trong `PROMPTS.md` = một nhánh = một Pull Request.
- Trước khi báo xong: `npm run lint && npm run typecheck && npm test && npm run build`.
- Báo cáo thẳng phần nào chưa chạy thử được.
- Không thêm tính năng ngoài tài liệu. Thấy tài liệu mâu thuẫn thì hỏi.
