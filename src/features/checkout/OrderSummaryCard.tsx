import { Row } from "../../components/Row";
import type { Points } from "../../services/api";
import { money } from "../../utils/format";
import type { CartLine } from "../cart/cartLines";
import { cartKey } from "../cart/CartProvider";
import { rewardValue } from "../points/Ticket";
import type { Totals } from "../store/previewTotals";
import { feeText } from "../store/shipping";

/** Đơn của bạn: từng món, phần được giảm và phí giao. */
export function OrderSummaryCard({ lines, reward, totals }: { lines: CartLine[]; reward?: Points["rewards"][number]; totals: Totals }) {
  const { first, byProvince, zone, fee, askZone } = totals;
  return (
    <div className="card">
      <h2>Đơn của bạn</h2>
      {lines.map((l) => (
        <Row key={cartKey(l)} className="dark" label={`${l.product?.name ?? "Sản phẩm không còn bán"} x ${l.quantity}`}>
          {l.product && money(l.product.price * l.quantity)}
        </Row>
      ))}
      {reward && (
        <Row className="gift" label={reward.name}>
          {rewardValue(reward.discount)}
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
