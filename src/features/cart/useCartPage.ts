import { useLoad } from "../../hooks/useLoad";
import { loadPlace } from "../address/places";
import { useMember } from "../member/MemberProvider";
import { usePoints } from "../points/usePoints";
import { firstOrder } from "../store/firstOrder";
import { loadStore } from "../store/loadStore";
import { previewTotals } from "../store/previewTotals";
import { goodsOf, loadCart, productOf } from "./cartLines";
import { useCart } from "./CartProvider";

/** Món trong giỏ với giá mới nhất, và tổng tiền xem trước. priced trống là chưa biết đủ giá để tính. */
export function useCartPage() {
  const { items, chosen, choose } = useCart();
  // Lấy lại giá mỗi lần mở giỏ; đổi số lượng thì không cần tải lại.
  const { data, error, reload } = useLoad(() => Promise.all([loadCart(items), loadStore()]), [], "cart");
  const member = useMember();
  const points = usePoints();
  const lines = items.map((item) => ({ item, product: productOf(data?.[0], item), on: chosen.includes(item) }));
  const store = data?.[1];
  const loaded = { empty: !items.length, lines, choose, error, reload };
  if (!store || lines.some((l) => l.product === undefined)) return { ...loaded, priced: undefined };

  const offer = firstOrder(store, member, points.data);
  const goods = goodsOf(lines.filter((l) => l.on).map((l) => ({ product: l.product, quantity: l.item.quantity })));
  // Khách đã lưu địa chỉ thì tính phí theo tỉnh thành đó, chưa thì phí biết ở màn hình đặt hàng
  const totals = previewTotals(store, goods, { offer, province: loadPlace().province });
  return { ...loaded, priced: { store, offer, totals } };
}
