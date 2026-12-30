# Zalo Mini App bán lẻ - ghi chú cho người sửa code

React 18, TypeScript, Vite 5 (plugin của Zalo chưa hỗ trợ bản mới hơn), `zmp-ui`, `zmp-sdk`. Máy chủ ở repo `api_products`, chỉ dùng API `/v1/store`. Cách tải lên Zalo: README.md.

- Hợp đồng API, luồng mua hàng và quy định Zalo: `docs/ZALO_MINI_APP.md`, chép từ `api_products`. Đổi API thì sửa cả hai repo. `src/services/api.ts` phải giống mục 4 của tài liệu. App phải chạy được với máy chủ bản cũ (`MAY_CHU_CU=1`).
- Chỉ các file trong `src/services` được gọi `zmp-sdk`: `api.ts` (máy chủ, đăng nhập, thanh toán), `zalo.ts` (chat, gọi, chia sẻ, quan tâm OA), `storage.ts` (bộ nhớ điện thoại). Dùng thêm hàm nào của Zalo thì thêm bản giả lập ở `tools/zalo-thu.ts`.
- Dùng chung nhiều màn hình thì để ở `src/components` (giao diện, không gọi API), `src/hooks`, `src/utils`; riêng một tính năng thì để ở `src/features/<tính năng>`. Biến giữ dữ liệu giữa các màn hình (như `seen` ở `useLoad.ts`) phải nằm ngoài component.
- Giỏ hàng, yêu thích, thông tin nhận hàng chỉ lưu trên điện thoại khách, đọc ghi qua `src/services/storage.ts`.
- Giao diện, chú thích, commit, tài liệu: tiếng Việt. Người dùng không rành kỹ thuật, câu báo lỗi phải nói được cách xử lý.
- Xem hàng không cần đăng nhập. Chỉ đăng nhập khi khách bấm Quan tâm Zalo OA hoặc Đặt hàng (`src/features/member/MemberProvider.tsx`): màn hình nào gọi `getPoints`, `getOrders` phải kiểm tra `followed`, `known` trước. Không quan tâm vẫn phải đặt hàng được, theo bài tổng hợp của bên thứ ba thì Zalo không cho ép quan tâm.
- Địa chỉ nhận hàng theo địa giới hai cấp (`src/features/address/places.ts`, giao diện ở `AddressFields.tsx`): tỉnh thành, xã phường, số nhà, ghép thành một dòng khi gửi. Danh sách ở `src/features/address/dia-gioi.json`, tạo bằng `tools/cap-nhat-dia-gioi.mjs`, không sửa tay.
- Hiệu ứng ở `src/components/motion.tsx`: chỉ chạy bằng `transform`, `opacity`; phải tắt khi `calm()`. `position: fixed` không đặt trong khối có `transform`.
- Báo cho khách: câu ngắn dùng `openSnackbar` và luôn có `type` (`success`, `info`, `warning`, `error`), màu và hình theo loại ở `app.css`; lỗi của ô dùng `Field`, lỗi cả màn hình dùng `LoadError`. Không dùng `alert()`, `confirm()`.
- Tin tức ở `src/features/news`, bài do cửa hàng viết ở trang quản trị. Không gắn sản phẩm hay nút mua vào bài, giữ câu nhắc hỏi bác sĩ ở cuối bài. Zalo cho tối đa 4 tab dưới nên lối vào ở Trang chủ và Tài khoản, chưa có bài thì ẩn. Màu từng mục ở `[data-topic]` trong `app.css`, hình vẽ ở `topics.tsx`, dùng làm ảnh bìa khi bài không có ảnh.
- Tiền và điểm do máy chủ tính. Tổng tiền xem trước ở giỏ hàng và đặt hàng chỉ tính ở `src/features/store/previewTotals.ts`. Mã giảm giá, giới thiệu bạn bè, quà cảm ơn, vòng quay ở `src/features/promotions`: mỗi đơn dùng một trong ba là mã, quà đổi điểm, ưu đãi đơn đầu tiên. Mỗi màn hình có đủ trạng thái đang tải, trống và lỗi.
- Repo công khai: không đưa khóa Zalo, token hay `.env` vào git. Không ghi token, địa chỉ, số điện thoại ra `console`.
- Kiểm tra: `npm run build` (cần `VITE_API_URL`, `VITE_DON_VI`, `VITE_DIA_CHI`, `VITE_OA_ID`). Xem trên máy tính: `npm run may-chu-gia` và `npm start`; đăng nhập, giỏ lưu lại và thanh toán chỉ thử được trong Zalo, hoặc giả lập bằng access token thử (`chay-local.mjs`, `tools/zalo-thu.ts`; không được lọt vào bản đóng gói).
