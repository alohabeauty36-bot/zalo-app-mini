import { useLoad } from "../../hooks/useLoad";
import { loadPlace } from "../address/places";
import { useMember } from "../member/MemberProvider";
import { usePoints } from "../points/usePoints";
import { bestCoupon, missingFor, nextCoupon } from "../promotions/coupons";
import { useCoupons } from "../promotions/useCoupons";
import { firstOrder } from "../store/firstOrder";
import { loadStore } from "../store/loadStore";
import { firstDiscount, previewTotals } from "../store/previewTotals";
import { goodsOf, loadCart, productOf } from "./cartLines";
import { useCart } from "./CartProvider";

/** Món trong giỏ với giá mới nhất, và tổng tiền xem trước. priced trống là chưa biết đủ giá để tính. */
export function useCartPage() {
  const { items, chosen, choose } = useCart();
  // Lấy lại giá mỗi lần mở giỏ; đổi số lượng thì không cần tải lại.
  const { data, error, reload } = useLoad(() => Promise.all([loadCart(items), loadStore()]), [], "cart");
  const member = useMember();
  const points = usePoints();
  const coupons = useCoupons().data;
  const lines = items.map((item) => ({ item, product: productOf(data?.[0], item), on: chosen.includes(item) }));
  const store = data?.[1];
  const loaded = { empty: !items.length, lines, choose, error, reload };
  if (!store || lines.some((l) => l.product === undefined)) return { ...loaded, missing: 0, priced: undefined };

  const offer = firstOrder(store, member, points.data);
  const goods = goodsOf(lines.filter((l) => l.on).map((l) => ({ product: l.product, quantity: l.item.quantity })));
  const first = firstDiscount(goods, { offer });
  const coupon = bestCoupon(coupons, goods, first); // mã được chọn sẵn ở màn hình đặt hàng
  const next = nextCoupon(coupons, goods, coupon?.discount ?? first);
  // Khách đã lưu địa chỉ thì tính phí theo tỉnh thành đó, chưa thì phí biết ở màn hình đặt hàng
  const totals = previewTotals(store, goods, { offer, coupon, province: loadPlace().province });
  // Còn thiếu bao nhiêu thì được lợi thêm: miễn phí giao trước, rồi ưu đãi đơn đầu tiên hoặc mã, bên nào gần hơn
  const toFree = (store.free_ship_from ?? 0) - totals.paid;
  const toLess = [offer && !first && !coupon ? offer.min_goods - goods : 0, next ? missingFor(next, goods) : 0].filter((n) => n > 0);
  const missing = toFree > 0 ? toFree : toLess.length ? Math.min(...toLess) : 0;
  return { ...loaded, missing, priced: { store, offer, coupon, next, totals } };
}
