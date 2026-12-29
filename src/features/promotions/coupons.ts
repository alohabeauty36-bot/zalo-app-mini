import type { Coupon } from "../../services/api";
import { money } from "../../utils/format";

/** Còn thiếu bao nhiêu tiền hàng thì dùng được mã. Máy chủ không cho mã giảm hết tiền hàng. */
export const missingFor = (c: Coupon, goods: number) => Math.max(c.min_goods, c.discount + 1) - goods;

/** Vì sao chưa nên hoặc chưa dùng được mã, "" là dùng được. first: ưu đãi đơn đầu tiên đang được trừ, không dùng chung với mã. */
export const couponReason = (c: Coupon, goods: number, first: number) => {
  const missing = missingFor(c, goods);
  return missing > 0 ? `Mua thêm ${money(missing)} để dùng` : c.discount <= first ? "Ưu đãi đơn đầu tiên đang giảm bằng hoặc nhiều hơn" : "";
};

/** Mã giảm nhiều nhất dùng được cho đơn này, để tự chọn sẵn cho khách. */
export const bestCoupon = (list: Coupon[] | null | undefined, goods: number, first: number) =>
  list?.filter((c) => !couponReason(c, goods, first)).sort((a, b) => b.discount - a.discount)[0];

/** Mã giảm nhiều hơn mức đang có mà khách với tới sớm nhất, để mời mua thêm. */
export const nextCoupon = (list: Coupon[] | null | undefined, goods: number, now: number) =>
  list?.filter((c) => c.discount > now && missingFor(c, goods) > 0).sort((a, b) => missingFor(a, goods) - missingFor(b, goods))[0];

/** Điều kiện dùng mã, một dòng. */
export const couponTerms = (c: Coupon) => {
  const end = c.ends_at && new Date(c.ends_at).toLocaleDateString("vi-VN", { day: "numeric", month: "numeric" });
  return `Đơn từ ${money(c.min_goods)}${end ? `, dùng đến ${end}` : ""}`;
};
