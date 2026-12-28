import { configAppView, events, EventName, followOA, getUserInfo, openChat, openPhone, openShareSheet } from "zmp-sdk/apis";

// Các hàm của Zalo mà màn hình cần. Đăng nhập và thanh toán ở api.ts, bộ nhớ trên điện thoại ở storage.ts.

const OA_ID = import.meta.env.VITE_OA_ID;

/** Khách tự từ chối hoặc đóng bảng của Zalo, không phải lỗi. */
export const isRefused = (e: unknown) => Number((e as { code?: unknown })?.code) === -201;

/** Màu chữ trên thanh trạng thái của điện thoại. Zalo cũ không có thì bỏ qua. */
export const setStatusBarText = (color: "white" | "black") => void configAppView({ headerTextColor: color }).catch(() => {});

/** Mở khung chat với Zalo OA, tin soạn sẵn. Khách tự bấm gửi. */
export const openStoreChat = (message = "") => openChat({ type: "oa", id: OA_ID, ...(message && { message }) });

export const callStore = (phone: string) => void openPhone({ phoneNumber: phone }).catch(() => {});

/** Mở bảng chia sẻ của Zalo. path: màn hình mở ra khi người nhận bấm vào. */
export const shareLink = (data: { title: string; description: string; thumbnail: string; path: string }) => openShareSheet({ type: "zmp_deep_link", data });

export const followStore = () => followOA({ id: OA_ID });

/** ask: hiện bảng xin phép của Zalo nếu khách chưa cho đọc tên. Khách từ chối thì vẫn đăng nhập được, chỉ không có tên. */
export const readProfile = (ask: boolean) =>
  getUserInfo({ autoRequestPermission: ask }).then(
    ({ userInfo }) => ({ name: userInfo.name ?? "", avatar: userInfo.avatar ?? "" }),
    () => ({ name: "", avatar: "" }),
  );

/** Báo khi khách vừa xong màn hình thanh toán. Trả hàm để thôi nghe. */
export const onPaymentDone = (listener: () => void) => {
  events.on(EventName.PaymentDone, listener);
  return () => void events.off(EventName.PaymentDone, listener);
};
