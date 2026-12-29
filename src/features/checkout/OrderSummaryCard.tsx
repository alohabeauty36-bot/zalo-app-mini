import { Photo } from "../../components/Photo";
import { Row } from "../../components/Row";
import type { Coupon, Points } from "../../services/api";
import { money } from "../../utils/format";
import type { CartLine } from "../cart/cartLines";
import { cartKey } from "../cart/CartProvider";
import { rewardValue } from "../points/Ticket";
import type { Totals } from "../store/previewTotals";
import { feeText } from "../store/shipping";

/** Đơn của bạn: từng món, phần được giảm và phí giao. */
export function OrderSummaryCard({ lines, reward, coupon, totals }: { lines: CartLine[]; reward?: Points["rewards"][number]; coupon?: Coupon; totals: Totals }) {
  const { first, byProvince, zone, fee, askZone } = totals;
  return (
    <div className="card">
      <h2>Món đã chọn</h2>
      {lines.map((l) => (
        <div key={cartKey(l)} className="order-item">
          <Photo src={l.product?.image ?? ""} />
          <span>
            {l.product?.name ?? "Sản phẩm không còn bán"}
            <small>Số lượng {l.quantity}</small>
          </span>
          {l.product && <b>{money(l.product.price * l.quantity)}</b>}
        </div>
      ))}
      {reward && (
        <Row className="gift" label={reward.name}>
          {rewardValue(reward.discount)}
        </Row>
      )}
      {coupon && (
        <Row className="gift" label={`Mã ${coupon.code}`}>
          {rewardValue(coupon.discount)}
        </Row>
      )}
      {first > 0 && (
        <Row className="gift" label="Ưu đãi đơn đầu tiên">
          {rewardValue(first)}
        </Row>
      )}
      <Row label={zone && fee ? `Phí giao hàng, ${zone}` : "Phí giao hàng"}>{askZone && fee ? `Chọn ${byProvince ? "tỉnh thành" : "khu vực"} để tính` : feeText(fee)}</Row>
    </div>
  );
}
