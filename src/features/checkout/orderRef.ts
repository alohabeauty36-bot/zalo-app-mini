import type { NewOrder, Order } from "../../services/api";
import { read, write } from "../../services/storage";
import { cartKey } from "../cart/CartProvider";

const KEY = "dat-dang-do";
const newRef = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");

// Mã của lần đặt chưa biết kết quả. Lưu trên điện thoại để mất mạng rồi đóng app, mở lại vẫn gửi mã cũ, không thành hai đơn.
let ref: string | undefined;

/** Mã gửi kèm đơn, giữ nguyên tới khi gọi clearRef. again: mã này đã gửi lần nào chưa. */
export const currentRef = () => {
  const old = ref ?? read(KEY, "");
  ref = old || newRef();
  write(KEY, ref);
  return { ref, again: !!old };
};

/** Đã biết kết quả: lần đặt sau là đơn mới. */
export const clearRef = () => {
  ref = undefined;
  write(KEY, "");
};

const itemsKey = (items: NewOrder["items"]) => items.map((i) => `${cartKey(i)}|${i.quantity}`).sort().join();

/**
 * Đơn máy chủ trả về có đúng là đơn khách vừa gửi không. Trùng ref thì máy chủ trả đơn của lần bấm trước,
 * có thể khác khi khách đã sửa giỏ hay thông tin nhận hàng, hoặc đơn đó đã giao, đã hủy từ lâu.
 */
export const isSameOrder = (sent: NewOrder, got: Order) => {
  // Món gửi không kèm loại thì máy chủ tự chọn loại, nên không so loại.
  const loose = sent.items.some((i) => i.variant_id == null);
  const plain = (items: NewOrder["items"]) => itemsKey(loose ? items.map((i) => ({ ...i, variant_id: undefined })) : items);
  return (
    (got.status === "new" || got.status === "confirmed") &&
    plain(sent.items) === plain(got.items) &&
    sent.method === got.method &&
    sent.note === got.note &&
    (sent.reward_id ?? 0) === (got.reward?.id ?? 0) && // 0 là ưu đãi đơn đầu tiên hoặc mã giảm giá
    (sent.coupon ?? "") === (got.coupon ?? "") &&
    sent.receiver.name === got.receiver.name &&
    sent.receiver.phone === got.receiver.phone &&
    sent.receiver.address === got.receiver.address
  );
};
