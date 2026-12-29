# Zalo Mini App bán lẻ

Người mua xem sản phẩm, đặt hàng, theo dõi đơn, tích điểm và đổi quà ngay trong Zalo. Dữ liệu lấy từ phần Bán lẻ của máy chủ `api_products` ([docs/ZALO_MINI_APP.md](docs/ZALO_MINI_APP.md)). Mini App không chứa khóa bí mật nào.

## Tải lên Zalo

### 1. Chuẩn bị một lần

1. Vào [developers.zalo.me](https://developers.zalo.me) tạo ứng dụng Zalo, rồi vào [mini.zalo.me/developers](https://mini.zalo.me/developers) tạo Mini App từ ứng dụng đó. Ghi lại **Mini App ID** (khác ID của ứng dụng Zalo).
2. Trong trang quản trị máy chủ, mở **Bán lẻ → Cài đặt cửa hàng**: điền thông tin cửa hàng, làm theo mục **Nối Zalo**, rồi tích **Mở cửa hàng**.
3. Ở **Sản phẩm → tab Bán lẻ**, điền giá và tồn kho cho ít nhất một sản phẩm.
4. Trong trang quản lý Mini App, xin hai quyền: **Native Storage** để giỏ hàng, món yêu thích và thông tin nhận hàng còn nguyên khi khách đóng app, và **Yêu cầu theo dõi Official Account** cho nút Quan tâm Zalo OA.
5. Liên kết Zalo OA của cửa hàng với ứng dụng Zalo ở bước 1. Ghi lại **ID của Zalo OA** trong phần thông tin tài khoản ở [oa.zalo.me](https://oa.zalo.me).
6. Cài [Node.js](https://nodejs.org) bản LTS trên máy Windows.

### 2. Tải bản xem thử

Bấm đúp **`tai-len-zalo.bat`**, trả lời các câu hỏi, rồi quét mã QR bằng Zalo của tài khoản quản lý Mini App. Tải xong có thêm một mã QR để mở app trên điện thoại.

Câu trả lời được lưu trên máy, lần sau chỉ cần bấm Enter.

### 3. Gửi duyệt và phát hành

1. Đặt thử một đơn trên điện thoại, cả Android và iPhone nếu có. Danh sách cần thử nằm ở mục 7 của [docs/ZALO_MINI_APP.md](docs/ZALO_MINI_APP.md).
2. Tắt **Chạy thử thanh toán** ở Cài đặt cửa hàng.
3. Chạy lại `tai-len-zalo.bat`, câu cuối chọn **c**.
4. Trong trang quản lý Mini App, hoàn tất xác thực đơn vị (liên kết Zalo OA đã xác thực, hoặc nộp giấy đăng ký kinh doanh).
5. Vào **Quản lý phiên bản → Danh sách phiên bản**, gửi xét duyệt bản vừa tải. Khi trạng thái là **Đã duyệt**, bấm **Publish**.

Đọc lại màn hình **Chính sách** trong app trước khi gửi duyệt. Nội dung nằm ở `src/features/store/policies.ts`, phải đúng với cách cửa hàng làm thật. Các con số cam kết (thời gian giao, hạn đổi trả, hạn hoàn tiền) nằm ở đầu file đó, đổi chính sách thì sửa cả `ngayCapNhat`.

### Khi gặp lỗi

| Thấy | Cách xử lý |
|---|---|
| Không gọi được máy chủ ở địa chỉ này | Mở `https://api.tenmien.vn/v1/store` bằng trình duyệt. Không ra chữ thì sửa tên miền hoặc SSL trước |
| Permission denied | Tài khoản Zalo vừa quét không quản lý Mini App này, hoặc sai Mini App ID |
| Mở app thấy "Cửa hàng đang tạm nghỉ" | Chưa tích **Mở cửa hàng** trong trang quản trị |
| Xem được sản phẩm nhưng màn hình Đơn mua báo chưa xác nhận được tài khoản Zalo | Sai **App Secret** ở mục Nối Zalo |
| Bấm Quan tâm Zalo OA báo chưa quan tâm được | Zalo chưa duyệt quyền **Yêu cầu theo dõi Official Account**, OA chưa liên kết với ứng dụng, hoặc sai ID của Zalo OA |
| Bấm Nhắn tin mà không mở được khung chat | Sai ID của Zalo OA, hoặc đang xem trên máy tính. Khung chat chỉ mở trong ứng dụng Zalo |
| Trang chủ không có banner, logo không đổi | Chưa đặt ở trang quản trị (**Bán lẻ → Banner**, **Bán lẻ → Cài đặt cửa hàng → Link logo**), ảnh trên Drive chưa chia sẻ cho Bất kỳ ai có đường liên kết, hoặc máy chủ chưa cập nhật bản mới |
| Bấm nút chia sẻ mà không mở được | Đang xem trên máy tính, hoặc Zalo trên điện thoại quá cũ. Cập nhật Zalo rồi thử lại |
| Không thấy ưu đãi đơn đầu tiên hay kệ Bán chạy | Chưa đặt mức giảm ở **Bán lẻ → Cài đặt cửa hàng**, chưa đủ 3 món có đơn đã xác nhận, hoặc máy chủ chưa cập nhật bản mới |
| Bấm Đặt hàng, có đơn nhưng không mở được màn hình thanh toán | Sai **Private Key**, hoặc chưa thêm COD, chuyển khoản trong Checkout SDK |

## Khi nào khách đăng nhập

- Mở app, xem sản phẩm, thêm vào giỏ: không đăng nhập.
- Bấm **Quan tâm Zalo OA** ở tab Tài khoản, màn hình Đơn mua, màn hình Điểm hoặc màn hình đặt hàng: Zalo hỏi khách có quan tâm không, rồi hỏi có cho đọc tên không. Khách quan tâm thì được đăng nhập, xem điểm và đổi quà. Không cho đọc tên vẫn đăng nhập được.
- Không quan tâm: vẫn đặt hàng được. Lúc bấm Đặt hàng, app chỉ lấy mã tài khoản Zalo để biết đơn của ai, không hỏi thêm gì.

## Xem với máy chủ trên máy mình

1. Trong thư mục `api_products`, chạy `php artisan serve` và để cửa sổ đó mở. Dùng Laragon hay XAMPP thì bỏ qua bước này.
2. Bấm đúp **`chay-local.bat`**, bấm Enter hoặc gõ địa chỉ máy chủ, ví dụ `http://127.0.0.1:8000`, `http://api_products.test`, `http://localhost/api_products/public`.

3. Muốn thử điểm, đơn hàng và đặt hàng: trong trang quản trị mở **Bán lẻ → Cài đặt cửa hàng → Đăng nhập thử trên máy**, bấm **Tạo access token thử**, chép rồi dán vào cửa sổ `chay-local.bat`. Bấm Enter thì chỉ xem hàng.

Với token thử, nút Quan tâm Zalo OA, bảng xin đọc tên và màn hình thanh toán là hộp hỏi giả lập. Đăng nhập, đơn hàng và điểm chạy thật trên máy chủ của bạn. Muốn thấy điểm tăng: đặt một đơn, rồi trong trang quản trị bấm **Đã nhận tiền** và chuyển đơn tới **Đã giao xong**. Mỗi token là một khách mới. Token thử không nằm trong bản tải lên Zalo.

Trang mở ra chỉ xem được trên máy này. Bản tải lên Zalo chạy trên điện thoại của khách nên cần địa chỉ `https://` công khai, không dùng được địa chỉ trên máy.

## Sửa code

```
npm install
npm run may-chu-gia      # máy chủ giả lập, cửa sổ thứ nhất
npm start                # mở http://localhost:5173, cửa sổ thứ hai
```

Không có access token thử thì trình duyệt máy tính không có nút Quan tâm Zalo OA, đăng nhập Zalo, bộ nhớ giỏ hàng và thanh toán. Đơn hàng, điểm và bước đặt hàng chỉ thử được trong ứng dụng Zalo.

- `src/services/api.ts` chép nguyên từ mục 4 của `docs/ZALO_MINI_APP.md`. Đổi thì sửa cả hai nơi.
- Mỗi tính năng một thư mục trong `src/features`, gồm màn hình (tên kết thúc bằng `Page`) và phần riêng của nó:
  - `shop`: trang chủ, trang danh mục, banner, kệ hàng. `product`: trang sản phẩm, thẻ sản phẩm, giá, đếm ngược giảm giá.
  - `cart`: giỏ hàng, chọn món để đặt. `checkout`: đặt hàng. `orders`: danh sách đơn, chi tiết đơn, mua lại.
  - `address`: chọn địa chỉ, thông tin nhận hàng. `member`: quan tâm Zalo OA, đăng nhập, tài khoản.
  - `reviews`: đánh giá sao, bình luận, món chờ đánh giá.
  - `points`: điểm và quà. `favorites`: yêu thích. `store`: phí giao, ưu đãi đơn đầu, nhắn tin, chính sách.
  - File `use...ts` lo tải dữ liệu và xử lý, file `.tsx` chỉ vẽ giao diện. Tiền xem trước tính ở `store/previewTotals.ts`, tra và tìm địa chỉ ở `address/places.ts`, `address/searchPlaces.ts`.
- `src/components`: mảnh giao diện dùng chung (khung màn hình, ô nhập, ảnh, biểu tượng, báo lỗi) và hiệu ứng (`motion.tsx`). `src/hooks`: tải dữ liệu, trượt ngang, mở chat. `src/utils`: viết tiền, câu báo lỗi. `src/services`: `api.ts` gọi máy chủ, `zalo.ts` gọi các chức năng của Zalo, `storage.ts` đọc ghi bộ nhớ trên điện thoại.
- Logo ở đầu trang chủ đặt ở trang quản trị. `src/logo.png` là logo dự phòng khi chưa đặt hoặc không tải được.
- Màu và khoảng cách ở `src/app.css`. Font Phudu và Be Vietnam Pro (giấy phép OFL) đóng gói cùng app, khai ở `src/fonts.css`.
- `VONG_QUAY=1 npm run may-chu-gia` để xem vòng quay trúng mã giảm giá.
- `MAY_CHU_CU=1 npm run may-chu-gia` để thử app với máy chủ bản cũ, chưa có banner, logo, lọc và đếm đơn, ưu đãi đơn đầu tiên, kệ Bán chạy, đánh giá, mã giảm giá, giới thiệu bạn bè, hạng thành viên, tin ưu đãi.
