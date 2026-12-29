import { useState } from "react";
import { useNavigate, useSnackbar } from "zmp-ui";
import { keepSeen, useLoad } from "../../hooks/useLoad";
import { ApiError, createOrder, pay, type Coupon, type NewOrder, type Order } from "../../services/api";
import { saveReceiver } from "../../services/storage";
import { messageOf } from "../../utils/errors";
import { goodsOf, loadCart } from "../cart/cartLines";
import { useCart } from "../cart/CartProvider";
import { useOffers } from "../member/useOffers";
import { useMember } from "../member/MemberProvider";
import { usePoints } from "../points/usePoints";
import { bestCoupon, couponReason } from "../promotions/coupons";
import { forgetInviter, inviter } from "../promotions/referral";
import { useCoupons } from "../promotions/useCoupons";
import { firstOrder } from "../store/firstOrder";
import { loadStore } from "../store/loadStore";
import { firstDiscount, previewTotals } from "../store/previewTotals";
import { clearRef, currentRef, isSameOrder } from "./orderRef";
import { useReceiverForm } from "./useReceiverForm";

/** Các lựa chọn của khách ở màn hình đặt hàng, tổng tiền xem trước và việc gửi đơn. */
export function useCheckout() {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const { chosen: items, clearChosen } = useCart();
  const cart = useLoad(() => Promise.all([loadCart(items), loadStore()]));
  const { followed, known, name, markOrdered } = useMember();
  const points = usePoints();
  const coupons = useCoupons();
  const offers = useOffers();
  const [wantOffers, setWantOffers] = useState(false); // luật buộc khách tự tích, không tích sẵn
  const receiverForm = useReceiverForm(name);
  const [method, setMethod] = useState<NewOrder["method"]>("cod");
  const [picked, setPicked] = useState<string>(); // khu vực khách tự chọn: chưa chọn là undefined, Nơi khác là chuỗi trống
  const [rewardId, setRewardId] = useState<number>();
  const [couponChoice, setCouponChoice] = useState<Coupon | null>(); // undefined: chưa chọn nên lấy mã tốt nhất, null: khách bỏ mã
  const [found, setFound] = useState<Coupon[]>([]); // mã khách gõ tay
  const [allowed, setAllowed] = useState<number>(); // máy chủ báo số tiền giảm đúng cho đơn đầu tiên, 0 là không được giảm
  const [sending, setSending] = useState(false);
  const [earlier, setEarlier] = useState<Order>(); // đơn của lần bấm trước, khác đơn đang đặt: chờ khách chọn

  const base = { cart, points, receiverForm, method, setMethod, setPicked, sending };
  if (!cart.data) return { ...base, order: undefined };

  const { form, place, keep, setFields, check } = receiverForm;
  const [lines, store] = cart.data;
  const reward = points.data?.rewards.find((r) => r.id === rewardId);
  const offer = firstOrder(store, { followed, known }, points.data);
  const goods = goodsOf(lines);
  const first = firstDiscount(goods, { offer, allowed });
  const couponList = coupons.data && [...found, ...coupons.data.filter((c) => !found.some((f) => f.code === c.code))];
  const wanted = couponChoice === undefined ? bestCoupon(couponList, goods, first) : couponChoice;
  const coupon = !reward && wanted && !couponReason(wanted, goods, first) ? wanted : undefined;
  const totals = previewTotals(store, goods, { offer, allowed, reward, coupon, province: place.province, picked });
  const { byProvince, zone, askZone } = totals;
  const askOffers = !!store.offers && !offers.loading && !offers.data?.agreed; // đã đồng ý rồi thì không hỏi lại

  // Mỗi đơn một mã hoặc một quà: chọn bên này thì bỏ bên kia.
  const chooseReward = (id?: number) => {
    setRewardId(id);
    if (id !== undefined) setCouponChoice(null);
  };
  const chooseCoupon = (choice: Coupon | null) => {
    setCouponChoice(choice);
    if (choice) setRewardId(undefined);
  };
  const findCoupon = (c: Coupon) => {
    setFound((old) => [c, ...old.filter((f) => f.code !== c.code)]);
    if (!couponReason(c, goods, first)) chooseCoupon(c);
  };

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
    } else if (e.code === "COUPON_UNAVAILABLE") {
      setCouponChoice(null);
      setFound([]);
      coupons.reload();
    }
  };

  const openOrder = (order: Order) => {
    clearRef();
    navigate(`/don-hang/${order.code}`, { replace: true, state: { placed: true } });
  };

  const submit = async () => {
    const { receiver, problem } = check(!byProvince && askZone);
    if (problem) {
      openSnackbar({ type: "error", text: problem });
      return;
    }
    setSending(true);
    try {
      const { ref, again } = currentRef();
      const sent: NewOrder = { ref, method, items, receiver, note: form.note.trim(), province: place.province, ...(!byProvince && zone && { zone }), ...(reward && { reward_id: reward.id }), ...(coupon && { coupon: coupon.code, coupon_discount: coupon.discount }), ...(totals.first && { first_discount: totals.first }), ...(inviter() && { referral: inviter() }), ...(askOffers && wantOffers && { offers: true }) };
      const order = await createOrder(sent);
      keepSeen(`order:${order.code}`, order);
      markOrdered();
      forgetInviter();
      if (again && !isSameOrder(sent, order)) {
        setSending(false);
        setEarlier(order);
        return;
      }
      clearChosen();
      if (keep) saveReceiver({ ...receiver, place });
      openOrder(order);
      // Đóng hay lỗi màn hình thanh toán thì đơn vẫn còn, chi tiết đơn có nút Tiếp tục thanh toán.
      if (order.checkout) pay(order.checkout).catch(() => {});
    } catch (e) {
      setSending(false);
      openSnackbar({ type: "error", text: messageOf(e), duration: 5000 });
      if (e instanceof ApiError) handleRefusal(e);
    }
  };

  const earlierOrder = earlier && {
    order: earlier,
    onView: () => openOrder(earlier),
    onOrderMore: () => {
      clearRef();
      setEarlier(undefined);
      submit();
    },
    onClose: () => setEarlier(undefined),
  };

  return { ...base, order: { lines, store, reward, coupon, totals, picker: couponList && { coupons: couponList, goods, first, chosen: coupon?.code, onChoose: chooseCoupon, onFound: findCoupon }, chooseReward, offers: askOffers ? { checked: wantOffers, onChange: setWantOffers } : undefined, submit, earlierOrder } };
}
