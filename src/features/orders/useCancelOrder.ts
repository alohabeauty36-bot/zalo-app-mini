import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSnackbar } from "zmp-ui";
import { ApiError, cancelOrder, type CancelReason, type Order } from "../../services/api";
import { messageOf } from "../../utils/errors";

/** Bảng hỏi lý do và việc hủy đơn. ask trống là đơn này khách không tự hủy được. */
export function useCancelOrder(order: Order | undefined, onCanceled: (order: Order) => void, reload: () => void) {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  // Bảng nằm trong lịch sử trang, nên nút Quay lại của điện thoại đóng bảng chứ không rời màn hình.
  const { state } = useLocation() as { state?: { canceling?: boolean } | null };
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const opened = useRef(false); // bấm nhanh hai lần chỉ mở hoặc đóng một lần
  useEffect(() => {
    opened.current = !!state?.canceling;
  }, [state]);
  const allowed = !!order?.can_cancel;

  const ask = () => {
    if (opened.current) return;
    opened.current = true;
    setError("");
    navigate(".", { state: { ...state, canceling: true }, animate: false });
  };
  const close = () => {
    if (!opened.current) return;
    opened.current = false;
    navigate(-1);
  };
  const cancel = async (reason: CancelReason) => {
    setBusy(true);
    setError("");
    try {
      onCanceled(await cancelOrder(order!.code, reason));
      close();
      openSnackbar({ type: "success", text: `Đã hủy đơn ${order!.code}` });
    } catch (e) {
      if (e instanceof ApiError && e.code === "ORDER_LOCKED") {
        close();
        reload(); // cửa hàng vừa xác nhận: hiện trạng thái mới, không còn nút hủy
        openSnackbar({ type: "error", text: e.message, duration: 5000 });
      } else if (opened.current) setError(messageOf(e));
      else openSnackbar({ type: "error", text: `Chưa hủy được đơn. ${messageOf(e)}`, duration: 5000 }); // khách đã đóng bảng trong lúc chờ
    } finally {
      setBusy(false);
    }
  };
  return { ask: allowed ? ask : undefined, asking: allowed && !!state?.canceling, busy, error, cancel, close };
}
