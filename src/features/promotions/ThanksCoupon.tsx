import type { Coupon } from "../../services/api";
import { CouponTicket } from "./CouponTicket";

/** Quà cảm ơn khách được tặng khi đơn giao xong. */
export const ThanksCoupon = ({ coupon }: { coupon: Coupon }) => (
  <div className="card">
    <h2>Cửa hàng tặng bạn mã cho đơn sau</h2>
    <div className="ticket">
      <CouponTicket coupon={coupon} />
    </div>
    <p className="hint">Mã chỉ dùng được trên tài khoản Zalo của bạn, có sẵn ở màn hình Đặt hàng.</p>
  </div>
);
