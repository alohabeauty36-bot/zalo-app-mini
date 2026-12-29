import { useState } from "react";
import { Sheet } from "../../components/Sheet";
import type { CancelReason, Order } from "../../services/api";
import { money } from "../../utils/format";

const REASONS: [CancelReason, string][] = [
  ["change_items", "Muốn đổi combo hoặc số lượng"],
  ["change_address", "Muốn đổi địa chỉ nhận"],
  ["mistake", "Đặt nhầm"],
  ["not_needed", "Không còn nhu cầu"],
];

/** Khách phải biết tiền của mình đi đâu trước khi hủy. */
function noteOf(order: Order) {
  if (order.payment === "paid") return `Bạn đã trả ${money(order.total)}. Hủy xong, bạn nhắn cửa hàng số tài khoản để được chuyển trả.`;
  if (order.method === "bank") return "Nếu bạn đã chuyển khoản, hủy xong hãy nhắn cửa hàng kèm mã đơn để được trả lại tiền.";
  return "Đơn đã hủy thì không khôi phục được, nhưng bạn có thể mua lại.";
}

/** Hỏi lý do rồi mới hủy đơn. */
export function CancelSheet({ order, busy, error, onCancel, onClose }: { order: Order; busy: boolean; error: string; onCancel: (reason: CancelReason) => void; onClose: () => void }) {
  const [reason, setReason] = useState<CancelReason>();
  return (
    <Sheet title="Vì sao bạn hủy đơn?" short onClose={onClose}>
      <div className="sheet-body">
        <p className="hint">
          {noteOf(order)}
          {order.points_used > 0 && ` ${order.points_used} điểm đã đổi được trả lại cho bạn.`}
        </p>
        <div>
          {REASONS.map(([id, name]) => (
            <label key={id} className="check">
              <input type="radio" name="reason" checked={reason === id} disabled={busy} onChange={() => setReason(id)} />
              {name}
            </label>
          ))}
        </div>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="pair">
          <button type="button" className="btn second" disabled={busy} onClick={onClose}>
            Giữ đơn
          </button>
          <button type="button" className="btn danger" disabled={busy || !reason} onClick={() => onCancel(reason!)}>
            {busy ? "Đang hủy" : "Hủy đơn"}
          </button>
        </div>
      </div>
    </Sheet>
  );
}
