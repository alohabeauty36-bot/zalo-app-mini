import type { Coupon } from "../../services/api";
import { CouponTicket } from "./CouponTicket";

/** Dải mã giảm giá ở trang chủ. Chỉ để khách biết, mã tốt nhất được chọn sẵn khi đặt hàng. */
export const CouponShelf = ({ coupons }: { coupons: Coupon[] }) => (
  <section className="shelf coupons">
    <div className="shelf-head">
      <h2>Mã giảm giá</h2>
      <small>Chọn sẵn khi đặt hàng</small>
    </div>
    <div className="shelf-row">
      {coupons.map((c) => (
        <div key={c.code} className="ticket">
          <CouponTicket coupon={c} />
        </div>
      ))}
    </div>
  </section>
);
