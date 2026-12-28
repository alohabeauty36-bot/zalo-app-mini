import { useSnackbar } from "zmp-ui";
import { openStoreChat } from "../services/zalo";

/** Mở khung chat với cửa hàng, không mở được thì báo cho khách. */
export function useChat() {
  const { openSnackbar } = useSnackbar();
  return (message = "") =>
    openStoreChat(message).catch(() =>
      openSnackbar({ type: "error", text: "Chưa mở được khung chat. Mở ứng dụng trong Zalo trên điện thoại, hoặc gọi cho cửa hàng.", duration: 5000 }),
    );
}
