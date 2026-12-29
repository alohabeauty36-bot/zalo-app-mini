import { Row } from "../../components/Row";
import type { Coupon, Store } from "../../services/api";
import { money } from "../../utils/format";
import { missingFor } from "../promotions/coupons";
import type { Totals } from "../store/previewTotals";
import { feeText } from "../store/shipping";

/** Tạm tính, mã giảm giá hoặc ưu đãi đơn đầu tiên, và phí giao. next: mã giảm nhiều hơn khi mua thêm. */
export function CartSummary({ offer, coupon, next, totals }: { offer: Store["first_order"]; coupon?: Coupon; next?: Coupon; totals: Totals }) {
  const { goods, first, fee, askZone } = totals;
  return (
    <div className="card">
      <Row label="Tạm tính">{money(goods)}</Row>
      {coupon && (
        <Row className="gift" label={`Mã ${coupon.code}`}>
          -{money(coupon.discount)}
        </Row>
      )}
      {offer &&
        !coupon &&
        (first ? (
          <Row className="gift" label="Ưu đãi đơn đầu tiên">
            -{money(first)}
          </Row>
        ) : (
          <p className="hint">
            Mua thêm {money(offer.min_goods - goods)} để được giảm {money(offer.discount)} cho đơn đầu tiên.
          </p>
        ))}
      {next && (
        <p className="hint">
          Mua thêm {money(missingFor(next, goods))} để dùng mã {next.code}, giảm {money(next.discount)}.
        </p>
      )}
      <Row label="Phí giao hàng">{askZone && fee ? "Tùy nơi nhận" : feeText(fee)}</Row>
    </div>
  );
}
