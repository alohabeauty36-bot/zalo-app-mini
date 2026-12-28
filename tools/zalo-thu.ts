// Thay các hàm chỉ có trong ứng dụng Zalo khi chạy "npm start" với access token thử (vite.config.mts). Không nằm trong bản đóng gói.
// Dữ liệu và mã lỗi trả về cùng dạng với zmp-sdk, nên code trong src không biết đang chạy thử.
export * from "zmp-sdk/apis";
import { events, EventName } from "zmp-sdk/apis";

const TOKEN: string = import.meta.env.VITE_ACCESS_TOKEN_THU;
const NAME = "Khách Thử";
const box = `zalo-thu-${TOKEN.slice(-8)}-`; // mỗi token là một khách, không dùng chung giỏ hàng

export const nativeStorage = {
  getItem: (key: string) => localStorage.getItem(box + key) ?? "",
  setItem: (key: string, value: string) => localStorage.setItem(box + key, value),
  removeItem: (key: string) => localStorage.removeItem(box + key),
};

export const getAccessToken = async () => TOKEN;

export async function followOA() {
  if (!confirm("Giả lập Zalo: quan tâm Zalo OA của cửa hàng?\n\nOK là đồng ý, Hủy là từ chối.")) throw { code: -201, message: "User denied" };
}

export async function getUserInfo({ autoRequestPermission = false } = {}) {
  if (autoRequestPermission && !nativeStorage.getItem("cho-doc-ten")) {
    if (!confirm(`Giả lập Zalo: cho ứng dụng đọc tên "${NAME}"?\n\nOK là đồng ý, Hủy là từ chối.`)) throw { code: -1401, message: "User denied" };
    nativeStorage.setItem("cho-doc-ten", "1");
  }
  return { userInfo: { id: "0", name: nativeStorage.getItem("cho-doc-ten") ? NAME : "", avatar: "" } };
}

export async function openChat({ message }: { message?: string }) {
  alert(`Giả lập Zalo: khung chat với Zalo OA.\n\nTin soạn sẵn: ${message || "(trống)"}`);
}

export async function openPhone({ phoneNumber }: { phoneNumber: string }) {
  alert(`Giả lập Zalo: gọi ${phoneNumber}.`);
}

export async function openShareSheet({ data }: { data: { title: string; description: string; path: string } }) {
  alert(`Giả lập Zalo: bảng chia sẻ.\n\n${data.title}\n${data.description}\nMở: ${data.path}`);
}

export const configAppView = async () => {};

export const CheckoutSDK = {
  createOrder: async ({ desc, amount }: { desc: string; amount: number }) => {
    alert(`Giả lập Zalo: màn hình thanh toán.\n\n${desc}, ${amount.toLocaleString("vi-VN")}đ`);
    events.emit(EventName.PaymentDone);
    return { orderId: "thu" };
  },
};
