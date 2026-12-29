// Thay các hàm chỉ có trong ứng dụng Zalo khi chạy "npm start" với access token thử (vite.config.mts). Không nằm trong bản đóng gói.
// Dữ liệu và mã lỗi trả về cùng dạng với zmp-sdk, nên code trong src không biết đang chạy thử.
export * from "zmp-sdk/apis";
import { events, EventName } from "zmp-sdk/apis";
import "./zalo-thu.css";

const TOKEN: string = import.meta.env.VITE_ACCESS_TOKEN_THU;
const NAME = "Khách Thử";
const box = `zalo-thu-${TOKEN.slice(-8)}-`; // mỗi token là một khách, không dùng chung giỏ hàng

/** Hộp thay cho màn hình của Zalo. Trả true khi bấm nút chính; bỏ trống no thì chỉ có một nút. */
function show(title: string, rows: [string, string][], yes: string, no?: string) {
  return new Promise<boolean>((resolve) => {
    const make = (tag: string, className: string, text = "") => Object.assign(document.createElement(tag), { className, textContent: text });
    const dialog = make("dialog", "zalo-thu") as HTMLDialogElement;
    dialog.setAttribute("aria-label", title);
    const list = make("dl", "");
    for (const [name, value] of rows) list.append(make("dt", "", name), make("dd", "", value));
    const buttons = make("div", "zalo-thu-buttons");
    const button = (text: string, className: string, value: string) => {
      const el = make("button", className, text) as HTMLButtonElement;
      el.type = "button";
      el.onclick = () => dialog.close(value);
      buttons.append(el);
    };
    if (no) button(no, "btn second", "");
    button(yes, "btn", "yes");
    dialog.append(make("small", "zalo-thu-tag", "Giả lập Zalo"), make("h2", "", title), list, buttons);
    dialog.onclose = () => {
      dialog.remove();
      resolve(dialog.returnValue === "yes");
    };
    document.body.append(dialog);
    dialog.showModal();
  });
}

export const nativeStorage = {
  getItem: (key: string) => localStorage.getItem(box + key) ?? "",
  setItem: (key: string, value: string) => localStorage.setItem(box + key, value),
  removeItem: (key: string) => localStorage.removeItem(box + key),
};

export const getAccessToken = async () => TOKEN;

export async function followOA() {
  if (!(await show("Quan tâm Zalo OA của cửa hàng?", [], "Quan tâm", "Từ chối"))) throw { code: -201, message: "User denied" };
}

export async function getUserInfo({ autoRequestPermission = false } = {}) {
  if (autoRequestPermission && !nativeStorage.getItem("cho-doc-ten")) {
    if (!(await show("Cho ứng dụng đọc tên của bạn?", [["Tên", NAME]], "Đồng ý", "Từ chối"))) throw { code: -1401, message: "User denied" };
    nativeStorage.setItem("cho-doc-ten", "1");
  }
  return { userInfo: { id: "0", name: nativeStorage.getItem("cho-doc-ten") ? NAME : "", avatar: "" } };
}

export async function openChat({ message }: { message?: string }) {
  await show("Khung chat với Zalo OA", [["Tin soạn sẵn", message || "(trống)"]], "Đóng");
}

export async function openPhone({ phoneNumber }: { phoneNumber: string }) {
  await show("Gọi điện", [["Số máy", phoneNumber]], "Đóng");
}

export async function openShareSheet({ data }: { data: { title: string; description: string; path: string } }) {
  await show("Bảng chia sẻ", [["Tiêu đề", data.title], ["Mô tả", data.description], ["Mở", data.path]], "Đóng");
}

export const configAppView = async () => {};

export const CheckoutSDK = {
  createOrder: async ({ desc, amount }: { desc: string; amount: number }) => {
    await show("Màn hình thanh toán", [["Nội dung", desc], ["Số tiền", `${amount.toLocaleString("vi-VN")}đ`]], "Xong");
    events.emit(EventName.PaymentDone);
    return { orderId: "thu" };
  },
};
