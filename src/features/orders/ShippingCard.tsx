import { CopyButton } from "../../components/CopyButton";
import { Row } from "../../components/Row";
import type { Order } from "../../services/api";

/** Đơn vị giao và mã vận đơn. Cửa hàng chưa điền thì không hiện. */
export function ShippingCard({ order }: { order: Order }) {
  if (!order.carrier && !order.tracking_code) return null;
  return (
    <div className="card">
      <h2>Vận đơn</h2>
      {order.carrier && <Row label="Đơn vị giao">{order.carrier}</Row>}
      {order.tracking_code && (
        <div className="copy-row">
          <span>Mã vận đơn</span>
          <b>{order.tracking_code}</b>
          <CopyButton label="mã vận đơn" value={order.tracking_code} />
        </div>
      )}
    </div>
  );
}
