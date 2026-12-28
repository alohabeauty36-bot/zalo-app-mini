import { Row } from "../../components/Row";
import type { Store } from "../../services/api";
import { money } from "../../utils/format";
import type { Totals } from "../store/previewTotals";
import { feeText } from "../store/shipping";

/** Tạm tính, ưu đãi đơn đầu tiên, phí giao và còn thiếu bao nhiêu để được miễn phí giao. */
export function CartSummary({ store, offer, totals }: { store: Store; offer: Store["first_order"]; totals: Totals }) {
  const { goods, first, paid, fee, askZone } = totals;
  const missing = (store.free_ship_from ?? 0) - paid;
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
      {missing > 0 && (
        <div className="free-ship">
          <p className="hint">Mua thêm {money(missing)} để được miễn phí giao hàng.</p>
          <i>
            <i style={{ transform: `scaleX(${paid / store.free_ship_from!})` }} />
          </i>
        </div>
      )}
    </div>
  );
}
