import type { CSSProperties } from "react";
import { Icon } from "../../components/Icon";
import type { Order } from "../../services/api";
import { money } from "../../utils/format";
import { STATUS } from "./status";

const HEADS: Record<Order["status"], [string, string]> = {
  new: ["Đã đặt hàng", "Cửa hàng sẽ gọi cho bạn để xác nhận."],
  confirmed: ["Đã xác nhận", "Cửa hàng đang gói hàng cho bạn."],
  shipping: ["Đang trên đường", "Bạn để ý điện thoại, người giao sẽ gọi."],
  done: ["Đã giao", "Cảm ơn bạn đã mua hàng."],
  canceled: ["Đơn đã hủy", "Muốn đặt lại thì bấm Mua lại đơn này."],
};
const STEPS = ["new", "confirmed", "shipping", "done"] as const;

/** Đơn đang tới đâu. placed: vừa đặt xong nên có dấu chúc mừng. unpaid: còn chờ khách xác nhận thanh toán trên Zalo. */
export function OrderProgress({ order, placed, unpaid }: { order: Order; placed: boolean; unpaid: boolean }) {
  const step = STEPS.indexOf(order.status as (typeof STEPS)[number]);
  const [head, sub] = HEADS[order.status];
  return (
    <div className="order-head">
      {placed && order.status === "new" && (
        <span className="cheer" aria-hidden="true">
          <Icon name="check" size={34} />
        </span>
      )}
      <h2 className={`status-${order.status}`}>{head}</h2>
      <p>{unpaid ? "Còn một bước xác nhận thanh toán trên Zalo." : order.cancel_reason ? `Lý do: ${order.cancel_reason}.` : sub}</p>
      {order.status === "canceled" && order.payment === "paid" && <p>Cửa hàng sẽ chuyển trả bạn {money(order.total)}. Nhắn cửa hàng số tài khoản để nhận tiền.</p>}
      {order.status === "canceled" && order.payment === "refunded" && <p>Cửa hàng đã hoàn tiền cho bạn.</p>}
      {step >= 0 && (
        <ol className="progress">
          {STEPS.map((s, i) => (
            <li key={s} style={{ "--i": i } as CSSProperties} className={i <= step ? "passed" : ""} aria-current={i === step ? "step" : undefined}>
              <i>{i <= step && <Icon name="check" size={14} />}</i>
              <span>{STATUS[s]}</span>
              {i === 0 && <small>{new Date(order.created_at).toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</small>}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
