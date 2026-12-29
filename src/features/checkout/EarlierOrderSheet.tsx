import { Sheet } from "../../components/Sheet";
import type { Order } from "../../services/api";
import { money } from "../../utils/format";

/** Lần bấm Đặt hàng trước mất mạng nhưng đơn đã tới cửa hàng, và khác đơn khách đang đặt: để khách chọn. */
export function EarlierOrderSheet({ order, onView, onOrderMore, onClose }: { order: Order; onView: () => void; onOrderMore: () => void; onClose: () => void }) {
  return (
    <Sheet title="Lần đặt trước đã thành công" short onClose={onClose}>
      <div className="ask">
        <p>
          Lần trước bị mất mạng nhưng cửa hàng đã nhận được đơn <b>{order.code}</b>. Đơn này khác với đơn bạn đang đặt:
        </p>
        <ul>
          {order.items.map((i) => (
            <li key={`${i.product_id}|${i.variant_id ?? ""}`}>
              {i.name} x {i.quantity}
            </li>
          ))}
        </ul>
        <p>
          Tổng cộng <b>{money(order.total)}</b>
        </p>
        <p className="hint">
          {order.status === "canceled"
            ? "Đơn đó đã hủy. Bạn đặt đơn mới nếu vẫn muốn mua."
            : "Muốn đổi đơn đó thì bấm Xem đơn rồi nhắn cửa hàng. Đặt thêm đơn mới thì cửa hàng giao cả hai đơn. Giỏ hàng của bạn vẫn giữ nguyên."}
        </p>
        <button type="button" className="btn" onClick={onView}>
          Xem đơn {order.code}
        </button>
        <button type="button" className="btn second" onClick={onOrderMore}>
          {order.status === "canceled" ? "Đặt đơn mới" : "Đặt thêm đơn mới"}
        </button>
      </div>
    </Sheet>
  );
}
