# Thiết kế backend

## 1. Kiến trúc

```
Trình duyệt
  ├─ Server Actions / Server Components ──► Next.js trên App Hosting ──► Firestore
  ├─ tải ảnh trực tiếp ───────────────────► Cloud Storage
  └─ lắng nghe thông báo ─────────────────► Firestore (chỉ notifications của mình)

Cloud Functions
  ├─ matchWants    khi có tin đăng mới  ──► tạo thông báo
  └─ expireOrders  mỗi giờ              ──► hủy đơn quá hạn, mở lại tin
```

Đặt Firestore, Functions và App Hosting cùng region hoặc gần nhau. Ưu tiên `asia-southeast1` (Singapore). Nếu App Hosting chưa có region này thì dùng `asia-east1` (Đài Loan) cho tất cả. **Region của Firestore không đổi được sau khi tạo.**

## 2. Collections

Mọi document có `createdAt`, `updatedAt` (server timestamp).

| Collection | ID | Trường |
|---|---|---|
| `users` | uid | displayName, photoURL, cohort, ratingSum, ratingCount, isLocked |
| `contacts` | uid | phone, zalo |
| `courses` | mã môn | name, faculty, bookIds[] |
| `books` | tự sinh | title, author, year, coverPrice, courseCodes[], recentPrices[] (tối đa 20) |
| `listings` | tự sinh | sellerId, sellerName, bookId, bookTitle, courseCodes[], price, condition (1–5), description, imagePaths[] (1–4), status, activeOrderId, boostedUntil |
| `wants` | `{uid}_{bookId}` | userId, bookId, bookTitle, maxPrice, status (`open`/`closed`) |
| `orders` | tự sinh | listingId, bookId, bookTitle, sellerId, buyerId, price, status, expiresAt, buyerContact?, sellerContact? |
| `reviews` | `{orderId}_{reviewerId}` | orderId, reviewerId, revieweeId, stars (1–5), comment |
| `notifications` | xem mục 5 | userId, type, listingId?, orderId?, isRead |
| `reports` | `{listingId}_{reporterId}` | listingId, reporterId, reason, status |
| `boosts` | tự sinh | listingId, sellerId, amount, simulated: true |

Firestore không có join, nên `bookTitle`, `courseCodes`, `sellerName` được chép sẵn vào `listings`. Khi admin sửa sách, cập nhật lại các tin đang mở.

Quyền admin là custom claim `admin: true`, gán bằng script, không lưu ở document mà người dùng có thể sửa.

## 3. Trạng thái

**Tin đăng:** `active → reserved → sold`; người bán hoặc admin có thể chuyển `active → hidden`.

**Đơn**

| Từ | Sang | Ai | Tác động |
|---|---|---|---|
| – | `requested` | Người mua | Tin vẫn `active`, hạn trả lời 72 giờ |
| `requested` | `accepted` | Người bán | Tin → `reserved`, hạn giao dịch 48 giờ, hai bên thấy liên hệ, các yêu cầu khác → `declined` |
| `requested` | `declined` | Người bán | – |
| `requested` | `cancelled` | Người mua | – |
| `accepted` | `completed` | Người mua | Tin → `sold`, lưu giá vào `books.recentPrices` |
| `accepted` | `cancelled` | Hai bên | Tin → `active`, xóa thông tin liên hệ khỏi đơn |
| `requested`, `accepted` | `expired` | Hệ thống | Như hủy |

Mọi chuyển đổi khác đều bị từ chối.

## 4. Hàm server

Mỗi hàm: kiểm tra session → kiểm tra `isLocked` → validate bằng Zod → kiểm tra quyền → thực hiện. Trả về `{ ok: true, data }` hoặc `{ ok: false, code, message }`, `message` bằng tiếng Việt.

| Hàm | Quy tắc riêng |
|---|---|
| `searchListings` | Lọc theo mã môn, sách, tình trạng, khoảng giá; không cần đăng nhập |
| `createListing` | Bắt buộc tick cam kết sách gốc; giá 1.000–2.000.000đ; đường dẫn ảnh phải thuộc thư mục của chính người đăng và file phải tồn tại |
| `updateListing`, `hideListing` | Chỉ người bán, chỉ khi `active`; khi ẩn tin thì các đơn `requested` → `declined` |
| `createWant` | Trả về ngay các tin `active` đang khớp |
| `requestOrder` | Không mua sách của mình; phải có thông tin liên hệ; mỗi người chỉ có một yêu cầu đang mở cho một tin |
| `acceptOrder`, `declineOrder` | Chỉ người bán; người bán phải có thông tin liên hệ mới được duyệt |
| `completeOrder` | Chỉ người mua |
| `cancelOrder` | Theo bảng trạng thái |
| `createReview` | Chỉ khi đơn `completed`; cộng `ratingSum`, `ratingCount` trong cùng transaction |
| `boostListing` | Chỉ người bán, tin `active`; `boostedUntil` = +3 ngày; ghi `boosts` với `simulated: true` |
| `reportListing` | Mỗi người báo cáo một tin tối đa một lần |
| `suggestPrice` | Xem mục 6 |

### acceptOrder: chống hai người cùng giữ một cuốn

Trong một Firestore transaction, đọc hết rồi mới ghi:
1. Đọc đơn, tin đăng, `contacts` của hai bên, các đơn `requested` khác của tin.
2. Dừng nếu người gọi không phải người bán, đơn không còn `requested`, hoặc tin không còn `active`.
3. Tin: `status = reserved`, `activeOrderId = orderId`.
4. Đơn: `status = accepted`, `expiresAt = now + 48h`, chép `buyerContact`, `sellerContact`.
5. Các đơn khác → `declined`. Tạo thông báo.

Khóa nằm ở `listing.status`: hai lượt duyệt đồng thời thì lượt sau phải đọc lại và bị từ chối.

## 5. Hàm nền

**`matchWants`** (onDocumentCreated `listings/{id}`)
- Tìm `wants` có `bookId` trùng, `status == open`, `maxPrice >= price`; bỏ qua chính người bán.
- ID thông báo = `match_{wantId}_{listingId}`. Trigger có thể chạy lặp, ID cố định giúp không gửi trùng.

**`expireOrders`** (mỗi giờ)
- Lấy đơn `requested` hoặc `accepted` có `expiresAt < now`.
- Mỗi đơn một transaction, đọc lại trạng thái trước khi đổi.

## 6. Tìm kiếm và gợi ý giá

**Tìm kiếm:** người dùng chọn môn trước (gõ mã hoặc tên, so khớp không dấu trên danh sách môn đã tải). Truy vấn tin `active` theo `courseCodes array-contains`, tối đa 200 tin, rồi lọc và sắp xếp trong bộ nhớ. Tin còn hạn đẩy lên đầu và có nhãn "Được đẩy". Đủ cho quy mô demo; khi dữ liệu lớn mới cần công cụ tìm kiếm riêng.

**Gợi ý giá:** từ 3 giá trong `recentPrices` trở lên thì lấy trung vị. Nếu không, lấy `coverPrice` × hệ số tình trạng, làm tròn đến 1.000đ. Ghi rõ nguồn gợi ý trên giao diện.

| Tình trạng | 5 Như mới | 4 Tốt | 3 Khá | 2 Cũ | 1 Rất cũ |
|---|---|---|---|---|---|
| Hệ số (giả định, cần khảo sát lại) | 0,7 | 0,6 | 0,5 | 0,3 | 0,2 |

## 7. Đăng nhập

Client đăng nhập Google → gửi ID token lên server → server tạo session cookie (httpOnly, secure, sameSite=lax). Mỗi request xác minh lại cookie. Khóa tài khoản: đặt `isLocked` và thu hồi refresh token.

Biến `ALLOWED_EMAIL_DOMAINS` (có thể để trống) giới hạn email trường. Kiểm tra ở server.

## 8. Security Rules

`firestore.rules`
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /notifications/{id} {
      allow read: if request.auth != null
                  && resource.data.userId == request.auth.uid;
      allow write: if false;
    }
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

`storage.rules`
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /listing-images/{uid}/{fileName} {
      allow get: if true;
      allow create: if request.auth != null
                    && request.auth.uid == uid
                    && request.resource.size < 5 * 1024 * 1024
                    && request.resource.contentType.matches('image/(jpeg|png|webp)');
      allow update, delete: if false;
    }
  }
}
```

Client nén ảnh xuống tối đa 1 MB trước khi tải lên.

## 9. Trang

`/` · `/mon/[code]` · `/sach/[listingId]` · `/dang-ban` · `/can-mua` · `/don` · `/don/[id]` · `/thong-bao` · `/ho-so` · `/nguoi-ban/[uid]` · `/dang-nhap` · `/admin`

Admin: quản lý môn và sách, xử lý báo cáo, khóa tài khoản, số liệu:
- GMV = tổng giá các đơn `completed`
- Tỷ lệ chốt = đơn `completed` / tổng số đơn
- Tỷ lệ khớp = số `wants` từng nhận thông báo khớp / tổng số `wants`
- Doanh thu đẩy tin (mô phỏng)

## 10. Test bắt buộc (Firebase Emulator)

1. Hai lượt `acceptOrder` đồng thời trên cùng một tin: đúng một lượt thành công.
2. Người không phải người bán không duyệt được đơn.
3. Người thứ ba không đọc được đơn và thông tin liên hệ.
4. Hủy đơn đã duyệt: tin về `active`, thông tin liên hệ bị xóa.
5. `matchWants` chạy hai lần chỉ tạo một thông báo.
6. `expireOrders` không đụng vào đơn đã `completed`.
7. Tài khoản bị khóa không thực hiện được thao tác ghi nào.
8. Rules: client không đọc được `contacts`, `orders`; không tải ảnh vào thư mục người khác.

## 11. Nội dung cấm

Giáo trình photo, bản in lậu, file PDF. Form đăng có ô cam kết, trang chi tiết có nút báo cáo, admin ẩn được tin.

## 12. Dữ liệu seed

- `data/courses.csv`: code, name, faculty
- `data/books.csv`: title, author, year, coverPrice, courseCodes. Nhiều mã môn cách nhau bằng dấu `;`
- File hiện tại là **dữ liệu mẫu để pilot**: mã môn, tác giả, năm, giá đều không có thật. Thay bằng dữ liệu thật trước khi mở cho người dùng.
- ID môn = `code`. ID sách = hash của title + author + year, để chạy seed lại không tạo trùng.
- Seed dừng và báo lỗi nếu `courseCodes` chứa mã không có trong `courses.csv`.
