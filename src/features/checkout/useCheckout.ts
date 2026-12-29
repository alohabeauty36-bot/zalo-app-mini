import { useState } from "react";
import { useNavigate, useSnackbar } from "zmp-ui";
import { keepSeen, useLoad } from "../../hooks/useLoad";
import { ApiError, createOrder, pay, type NewOrder } from "../../services/api";
import { saveReceiver } from "../../services/storage";
import { messageOf } from "../../utils/errors";
import { goodsOf, loadCart } from "../cart/cartLines";
import { useCart } from "../cart/CartProvider";
import { useMember } from "../member/MemberProvider";
import { usePoints } from "../points/usePoints";
import { firstOrder } from "../store/firstOrder";
import { loadStore } from "../store/loadStore";
import { previewTotals } from "../store/previewTotals";
import { useReceiverForm } from "./useReceiverForm";

const newRef = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");

// Giữ tới khi đặt xong: mất mạng, thoát ra rồi vào lại vẫn gửi mã cũ nên không thành hai đơn.
let ref = newRef();

/** Các lựa chọn của khách ở màn hình đặt hàng, tổng tiền xem trước và việc gửi đơn. */
export function useCheckout() {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const { chosen: items, clearChosen } = useCart();
  const cart = useLoad(() => Promise.all([loadCart(items), loadStore()]));
  const { followed, known, name, markOrdered } = useMember();
  const points = usePoints();
  const receiverForm = useReceiverForm(name);
  const [method, setMethod] = useState<NewOrder["method"]>("cod");
  const [picked, setPicked] = useState<string>(); // khu vực khách tự chọn: chưa chọn là undefined, Nơi khác là chuỗi trống
  const [rewardId, setRewardId] = useState<number>();
  const [allowed, setAllowed] = useState<number>(); // máy chủ báo số tiền giảm đúng cho đơn đầu tiên, 0 là không được giảm
  const [sending, setSending] = useState(false);

  const base = { cart, points, receiverForm, method, setMethod, setPicked, setRewardId, sending };
  if (!cart.data) return { ...base, order: undefined };

  const { form, place, keep, setFields, check } = receiverForm;
  const [lines, store] = cart.data;
  const reward = points.data?.rewards.find((r) => r.id === rewardId);
  const offer = firstOrder(store, { followed, known }, points.data);
  const totals = previewTotals(store, goodsOf(lines), { offer, allowed, reward, province: place.province, picked });
  const { first, byProvince, zone, askZone } = totals;

  /** Máy chủ không nhận đơn: đưa khách tới đúng chỗ cần sửa. */
  const handleRefusal = (e: ApiError) => {
    if (e.code === "INVALID_INPUT") {
      setFields(Object.fromEntries(Object.entries(e.extra.fields ?? {}).map(([k, v]) => [k, String(Array.isArray(v) ? v[0] : v)])));
    } else if (e.code === "OUT_OF_STOCK") {
      navigate(-1);
    } else if (e.code === "FIRST_ORDER_CHANGED") {
      setAllowed(Number(e.extra.first_discount) || 0);
    } else if (e.code === "REWARD_UNAVAILABLE") {
      setRewardId(undefined);
      points.reload();
    }
  };

  const submit = async () => {
    const { receiver, problem } = check(!byProvince && askZone);
    if (problem) {
      openSnackbar({ type: "error", text: problem });
      return;
    }
    setSending(true);
    try {
      const order = await createOrder({ ref, method, items, receiver, note: form.note.trim(), province: place.province, ...(!byProvince && zone && { zone }), ...(reward && { reward_id: reward.id }), ...(first && { first_discount: first }) });
      ref = newRef();
      keepSeen(`order:${order.code}`, order);
      markOrdered();
      clearChosen();
      if (keep) saveReceiver({ ...receiver, place });
      navigate(`/don-hang/${order.code}`, { replace: true, state: { placed: true } });
      // Đóng hay lỗi màn hình thanh toán thì đơn vẫn còn, chi tiết đơn có nút Tiếp tục thanh toán.
      if (order.checkout) pay(order.checkout).catch(() => {});
    } catch (e) {
      setSending(false);
      openSnackbar({ type: "error", text: messageOf(e), duration: 5000 });
      if (e instanceof ApiError) handleRefusal(e);
    }
  };

  return { ...base, order: { lines, store, reward, totals, submit } };
}
