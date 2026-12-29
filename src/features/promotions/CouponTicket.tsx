import type { Coupon } from "../../services/api";
import { number } from "../../utils/format";
import { couponTerms } from "./coupons";

/** Vé mã giảm giá, cuống vé ghi số tiền giảm. off: đơn này chưa dùng được. */
export const CouponTicket = ({ coupon: c, note, off = false }: { coupon: Coupon; note?: string; off?: boolean }) => (
  <>
    <span className={`stub${off ? " off" : ""}`}>
      Giảm
      <b>{c.discount < 1000 ? `${c.discount}đ` : `${number(c.discount / 1000)}K`}</b>
    </span>
    <span className="ticket-body">
      <b>{c.name}</b>
      <small>{c.code}</small>
      <small>{note || couponTerms(c)}</small>
    </span>
  </>
);
