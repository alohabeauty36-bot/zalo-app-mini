import type { Coupon, Points, Store } from "../../services/api";
import { shippingFee, zoneOf, zonesByProvince } from "./shipping";

type Choices = {
  /** Ưu đãi đơn đầu tiên khách còn dùng được. */
  offer: Store["first_order"];
  /** Số tiền giảm cho đơn đầu tiên mà máy chủ vừa báo lại, 0 là không được giảm. Có thì dùng thay offer. */
  allowed?: number;
  /** Quà hoặc voucher đổi bằng điểm. Đã đổi thì không tính ưu đãi đơn đầu tiên. */
  reward?: Points["rewards"][number];
  /** Mã giảm giá. Có thì không tính ưu đãi đơn đầu tiên. Không dùng cùng reward. */
  coupon?: Coupon;
  /** Mã tỉnh thành nhận hàng, trống là chưa chọn. */
  province: string;
  /** Khu vực khách tự chọn khi khu vực chưa xếp tỉnh thành: undefined là chưa chọn, trống là Nơi khác. */
  picked?: string;
};
export type Totals = ReturnType<typeof previewTotals>;

/** Số tiền ưu đãi đơn đầu tiên khi khách không đổi điểm, không dùng mã. */
export const firstDiscount = (goods: number, { offer, allowed }: Pick<Choices, "offer" | "allowed">) => allowed ?? (offer && goods >= offer.min_goods ? offer.discount : 0);

/**
 * Tổng tiền để xem trước, dùng chung cho giỏ hàng và đặt hàng nên hai màn hình luôn khớp nhau.
 * Máy chủ tính lại khi đặt. goods: tiền hàng trước khi giảm.
 */
export function previewTotals(store: Store, goods: number, { offer, allowed, reward, coupon, province, picked }: Choices) {
  const first = reward || coupon ? 0 : firstDiscount(goods, { offer, allowed });
  const paid = goods - (reward?.discount ?? coupon?.discount ?? first);
  const byProvince = zonesByProvince(store);
  const zone = byProvince ? zoneOf(store, province) : picked;
  const fee = shippingFee(store, paid, zone);
  const askZone = !!store.shipping_zones?.length && zone === undefined; // chưa chọn khu vực nên chưa biết phí
  return { goods, first, paid, byProvince, zone, fee, askZone, total: paid + (askZone ? 0 : fee) };
}
