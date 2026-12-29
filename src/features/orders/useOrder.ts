import { useEffect, useState } from "react";
import { useSnackbar } from "zmp-ui";
import { useLoad } from "../../hooks/useLoad";
import { getOrder, pay } from "../../services/api";
import { onPaymentDone } from "../../services/zalo";

/** Một đơn và việc thanh toán của đơn đó. askPay trống là không còn bước thanh toán nào. */
export function useOrder(code: string) {
  const { openSnackbar } = useSnackbar();
  const { data: order, error, loading, reload, replace } = useLoad(() => getOrder(code), [code], `order:${code}`);
  const [settling, setSettling] = useState(false);

  // Khách vừa xong màn hình thanh toán: Zalo báo máy chủ có thể chậm vài giây, nên hỏi lại một lần sau 10 giây.
  useEffect(() => {
    let timer = 0;
    const done = () => {
      setSettling(true);
      reload();
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        setSettling(false);
        reload();
      }, 10000);
    };
    const stop = onPaymentDone(done);
    return () => {
      stop();
      clearTimeout(timer);
    };
  }, [reload]);

  const checkout = settling ? null : order?.checkout;
  const askPay = checkout
    ? () => void pay(checkout).catch(() => openSnackbar({ type: "error", text: "Chưa mở được màn hình thanh toán của Zalo. Thử lại hoặc gọi cửa hàng.", duration: 5000 }))
    : undefined;
  return { order, error, loading, reload, replace, askPay };
}
