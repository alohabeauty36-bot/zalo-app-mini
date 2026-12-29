import { Row } from "../../components/Row";
import type { Store } from "../../services/api";
import { money } from "../../utils/format";
import type { Totals } from "../store/previewTotals";
import { feeText } from "../store/shipping";

/** Tạm tính, ưu đãi đơn đầu tiên và phí giao. */
export function CartSummary({ offer, totals }: { offer: Store["first_order"]; totals: Totals }) {
  const { goods, first, fee, askZone } = totals;
  return (
    <div className="card">
      <Row label="Tạm tính">{money(goods)}</Row>
      {offer &&
        (first ? (
          <Row className="gift" label="Ưu đãi đơn đầu tiên">
            -{money(first)}
          </Row>
        ) : (
          <p className="hint">
            Mua thêm {money(offer.min_goods - goods)} để được giảm {money(offer.discount)} cho đơn đầu tiên.
          </p>
        ))}
      <Row label="Phí giao hàng">{askZone && fee ? "Tùy nơi nhận" : feeText(fee)}</Row>
    </div>
  );
}
