import { nativeStorage } from "zmp-sdk/apis";

// Quyền Native Storage chưa được Zalo duyệt thì đọc ghi báo lỗi: app vẫn chạy, chỉ quên khi khách đóng app.
export function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(nativeStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}

export function write(key: string, value: unknown) {
  try {
    nativeStorage.setItem(key, JSON.stringify(value));
  } catch {
    // xem chú thích ở read
  }
}

/** Thông tin nhận hàng khách lưu sẵn. Chỉ nằm trên điện thoại của khách, gửi đi khi khách bấm Đặt hàng. */
export type Receiver = { name: string; phone: string; address: string; place?: Place };
/** Địa chỉ khách đã chọn: mã tỉnh thành, mã xã phường, số nhà. Bản app cũ chỉ lưu address gõ tay nên không có. */
export type Place = { province: string; ward: string; street: string };
const KEY = "nguoi-nhan";
let receiver: Receiver | undefined;
export const loadReceiver = () => (receiver ??= read<Receiver>(KEY, { name: "", phone: "", address: "" }));
export const saveReceiver = (value: Receiver) => write(KEY, (receiver = value));

export const cleanPhone = (phone: string) => phone.replace(/[\s.-]/g, "");
export const validPhone = (phone: string) => /^0\d{9}$/.test(cleanPhone(phone));
export const WRONG_PHONE = "Số điện thoại cần đủ 10 chữ số, bắt đầu bằng 0.";
