# API cần viết thêm cho Mini App

Tài liệu giao việc cho người viết API ở repo `api_products`. Mini App bản mới đã gọi sẵn các API này. Khi máy chủ chưa có, app vẫn chạy và tự bỏ phần còn thiếu, nên cập nhật Mini App trước hay máy chủ trước đều được.

| Việc | Cần cho | Khi chưa có thì khách thấy |
|---|---|---|
| 1. Banner trang chủ | Dải ảnh chạy trên trang chủ | Trang chủ không có banner |
| 2. Lọc và đếm đơn | Tab Đơn hàng, Lịch sử mua hàng, số đơn ở Tài khoản | Đơn tìm trong 20 đơn gần nhất, phải bấm **Xem đơn cũ hơn** để tìm tiếp. Khách có trên 20 đơn thì không thấy số đếm |

Các phần khác của giao diện mới (tìm kiếm, kệ hàng, mua lại, điểm, yêu thích, thông tin nhận hàng, nhắn tin) dùng API đang có hoặc hàm của Zalo, không cần viết thêm.

Quy tắc chung giữ như mục 3 của [ZALO_MINI_APP.md](ZALO_MINI_APP.md): JSON UTF-8, lỗi có dạng `{"error": {"code": "...", "message": "..."}}`, câu lỗi viết bằng tiếng Việt và nói được cách xử lý.

## 1. Banner trang chủ

### `GET /v1/store/banners`

Không cần đăng nhập. Mini App gọi mỗi lần khách mở trang chủ.

```json
{
  "items": [
    { "id": 3, "image": "https://...", "alt": "Trà sen mới về", "link": { "type": "line", "value": "Trà" } },
    { "id": 5, "image": "https://...", "alt": "Cà phê rang mộc giảm giá", "link": { "type": "product", "value": "SP12" } },
    { "id": 6, "image": "https://...", "alt": "Đổi điểm lấy quà", "link": { "type": "points", "value": "" } }
  ]
}
```

| Trường | Ý nghĩa |
|---|---|
| `id` | Số nguyên, không trùng nhau |
| `image` | Link đặt thẳng vào `<img>`, chỉ `https`. Tỉ lệ 9:4, nên dùng ảnh 1080 x 480 |
| `alt` | Nội dung banner bằng chữ, đọc cho người khiếm thị và hiện khi ảnh hỏng. Bắt buộc |
| `link.type` | `product` mở một sản phẩm, `line` mở một kệ hàng, `points` mở màn hình Điểm, `none` bấm không mở gì |
| `link.value` | `product`: mã sản phẩm. `line`: `Trà`, `Cà phê`, `Ngũ cốc` hoặc `Khác`. Hai loại còn lại: `""` |

- Trả theo thứ tự hiện, tối đa 10 banner, chỉ những banner đang bật. Không có banner nào thì trả `{"items": []}`, không trả lỗi.
- Banner trỏ tới sản phẩm đã ngừng bán lẻ: vẫn trả, nhưng đổi `link` thành `{"type": "none", "value": ""}` để khách không mở vào màn hình báo lỗi.
- Không có loại link ra trang ngoài, vì Zalo không cho Mini App dẫn khách ra ngoài.
- Cửa hàng đang đóng: trả lỗi `503 STORE_CLOSED` như `GET /v1/store/products` (gọi `Store::open()`).

### Trang quản trị

Thêm tab **Banner** trong phần Bán lẻ (`ban-le.js`), làm giống phần quà đổi điểm: danh sách, thêm, sửa, xóa.

| API | Việc |
|---|---|
| `GET /admin/store/banners` | Mọi banner, cả đang tắt |
| `POST /admin/store/banners` | Thêm |
| `PUT /admin/store/banners/{banner}` | Sửa |
| `DELETE /admin/store/banners/{banner}` | Xóa |

Địa chỉ đầy đủ theo nhóm quản trị đang có trong `routes/api.php`. Cả bốn trả `{"items": [...]}` là danh sách sau khi đổi, giống `rewards`.

Nội dung gửi lên khi thêm và sửa:

```json
{ "image": "https://drive.google.com/file/d/.../view", "alt": "Trà sen mới về", "link_type": "line", "link_value": "Trà", "position": 1, "active": true }
```

| Trường | Điều kiện | Câu báo lỗi gợi ý |
|---|---|---|
| `image` | Bắt buộc. Đọc bằng `MediaLink::parse`, nhận link từng file trên Google Drive hoặc link `https` | Câu có sẵn của `MediaLink` |
| `alt` | Bắt buộc, tối đa 150 ký tự | Điền nội dung banner bằng chữ. |
| `link_type` | `product`, `line`, `points`, `none` | Chọn nơi mở khi khách bấm banner. |
| `link_value` với `product` | Sản phẩm đang bán lẻ | Sản phẩm này chưa bán lẻ. Đặt giá ở tab Sản phẩm trước, hoặc chọn sản phẩm khác. |
| `link_value` với `line` | Có trong `config('shoppe.product_lines')` | Chọn một loại hàng trong danh sách. |
| `position` | Số nguyên từ 1, số nhỏ đứng trước | Thứ tự là số từ 1. |
| `active` | Đúng hoặc sai | |

- Bật quá 10 banner thì báo: "Đang bật đủ 10 banner. Tắt bớt một banner rồi bật lại."
- Khi hiện danh sách, vẽ thử ảnh theo tỉ lệ 9:4 để người bán thấy ảnh có bị cắt không, và ghi cạnh ô ảnh: "Ảnh ngang 1080 x 480. File trên Drive phải chia sẻ cho Bất kỳ ai có đường liên kết."

### Bảng dữ liệu

Migration mới, bảng `store_banners`:

| Cột | Kiểu |
|---|---|
| `id` | khóa chính |
| `image` | chuỗi 500 |
| `alt` | chuỗi 150 |
| `link_type` | chuỗi 10, mặc định `none` |
| `link_value` | chuỗi 100, mặc định `''` |
| `position` | số nguyên, mặc định 1 |
| `active` | đúng/sai, mặc định đúng |

Sắp theo `position`, rồi `id`.

`MediaLink::imageUrl` đang xin ảnh Drive rộng 800 điểm, banner cần khoảng 1200 điểm để nét trên điện thoại. Thêm tham số chiều rộng, mặc định vẫn 800 để ảnh sản phẩm không đổi.

Khai `GET v1/store/banners` trong `config/api_catalog.php` giống `GET v1/store/products`: không cần đăng nhập, 300 lượt, tính theo IP, tắt được.

## 2. Lọc và đếm đơn của người mua

### `GET /v1/store/orders?page=&status=`

API đang có, thêm một tham số và một trường. Cần đăng nhập như cũ, vẫn chỉ trả đơn của chính người mua.

- `status`: các trạng thái cách nhau dấu phẩy, ví dụ `status=new,confirmed`. Trống hoặc không gửi là mọi đơn, như hiện nay. Bỏ qua giá trị lạ, không báo lỗi. Nếu mọi giá trị đều lạ thì coi như không lọc.
- `total_pages` tính theo danh sách đã lọc.
- `counts`: số đơn của người mua theo từng trạng thái, **không** phụ thuộc `status`. Luôn đủ 5 mục, không có đơn thì là 0.

```json
{
  "page": 1,
  "total_pages": 1,
  "items": [],
  "counts": { "new": 1, "confirmed": 0, "shipping": 2, "done": 14, "canceled": 1 }
}
```

Mini App gửi các nhóm sau:

| Mục trong app | `status` |
|---|---|
| Tất cả | không gửi |
| Chờ giao | `new,confirmed` |
| Đang giao | `shipping` |
| Đã giao, Lịch sử mua hàng | `done` |
| Đã hủy | `canceled` |

Phía quản trị đã có cách đếm này trong `Admin\StoreController::orders`, dùng lại được. Không cần cột mới.

## 3. Test cần có (`tests/Feature/StoreTest.php`)

- Xem banner không cần đăng nhập, đúng thứ tự, không có banner đang tắt.
- Banner trỏ tới sản phẩm đã thôi bán lẻ trả `link.type` là `none`.
- Chưa có banner thì trả danh sách rỗng, mã 200.
- Thêm banner với link sai, loại hàng lạ hoặc sản phẩm chưa bán lẻ thì báo lỗi đúng ô.
- Bật banner thứ 11 bị từ chối, sửa một trong 10 banner đang bật thì được.
- Người không phải quản trị không gọi được API quản trị banner.
- `status=new,confirmed` chỉ trả hai loại đơn đó và `total_pages` tính theo chúng.
- `counts` đủ 5 mục, không đổi khi lọc, không tính đơn của người khác.

## 4. Khi viết xong

1. Chép `docs/ZALO_MINI_APP.md` từ repo này đè lên file cùng tên bên `api_products`. File ở đây đã mô tả sẵn hai API trên.
2. Bỏ dòng "Chưa có trên máy chủ" ở mục 3 của file đó, ở cả hai repo, rồi xóa tài liệu này.
3. Mở Mini App, kiểm tra banner chạy và bấm mở đúng chỗ, số đơn ở Tài khoản khớp trang quản trị.

Muốn xem app chạy với hai API này trước khi viết: `npm run may-chu-gia` rồi `npm start`. Muốn xem app với máy chủ chưa có chúng: đặt biến `MAY_CHU_CU=1` trước khi chạy `npm run may-chu-gia`.

## 5. Có thể làm sau

Chưa cần cho bản này, Mini App chưa gọi:

- **Đồng bộ yêu thích và thông tin nhận hàng.** Hai thứ này đang lưu trên điện thoại của khách, đổi máy là mất. Muốn giữ theo tài khoản Zalo thì cần bảng riêng, và phải cập nhật màn hình Chính sách vì khi đó cửa hàng lưu thêm thông tin cá nhân.
- **Tìm kiếm ở máy chủ.** App đang tải lần lượt mọi trang sản phẩm rồi tự tìm trên máy. Cách này hợp với vài trăm sản phẩm, nhiều hơn thì nên có `GET /store/products?q=&line=`.
