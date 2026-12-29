import { getReferral } from "../../services/api";
import { read, write } from "../../services/storage";
import { loadStore } from "../store/loadStore";

/** Tên trong link chia sẻ, ví dụ /?gt=ABCD2345. */
const PARAM = "gt";
// Mã của bạn bè đã gửi link cho khách, nằm trên điện thoại tới khi khách đặt đơn đầu tiên.
const KEY = "duoc-gioi-thieu";

/** Khách mở app từ link của bạn bè thì nhớ mã. Mã đúng hay không do máy chủ xét khi đặt đơn. */
export const keepInviter = (search: string) => {
  const code = new URLSearchParams(search).get(PARAM) ?? "";
  if (/^[a-z0-9]{4,20}$/i.test(code)) write(KEY, code);
};
export const inviter = () => read(KEY, "");
export const forgetInviter = () => write(KEY, "");

/** Gắn mã của người chia sẻ vào đường dẫn. */
export const withCode = (path: string, code: string) => (code ? `${path}?${PARAM}=${code}` : path);

let mine: Promise<string> | null = null;
/** Mã của khách để gắn vào link chia sẻ. Trống khi chưa đăng nhập, chưa nhận đơn nào, cửa hàng không bật, hoặc đang lỗi. */
export const myCode = async (known: boolean) => {
  if (!known || !(await loadStore().catch(() => null))?.referral) return "";
  const code = await (mine ??= getReferral().then((r) => r.code, () => ""));
  if (!code) mine = null; // có thể vừa nhận đơn đầu tiên, lần sau hỏi lại
  return code;
};
