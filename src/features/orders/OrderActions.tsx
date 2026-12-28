import type { Order } from "../../services/api";
import { isOver } from "./status";
import { useReorder } from "./useReorder";

/** Nút ở chân trang: mua lại đơn đã xong, thanh toán tiếp, hoặc cập nhật trạng thái. */
export function OrderActions({ order, loading, onPay, onReload }: { order: Order; loading: boolean; onPay?: () => void; onReload: () => void }) {
  const { reorder, busy } = useReorder();
  if (isOver(order)) {
    return (
      <button type="button" className="btn grow" disabled={busy} onClick={() => reorder(order)}>
        {busy ? "Đang thêm vào giỏ" : "Mua lại đơn này"}
      </button>
    );
  }
  if (onPay) {
    return (
      <button type="button" className="btn grow" disabled={loading} onClick={onPay}>
        Tiếp tục thanh toán
      </button>
    );
  }
  return (
    <button type="button" className="btn second grow" disabled={loading} onClick={onReload}>
      {loading ? "Đang cập nhật" : "Cập nhật trạng thái"}
    </button>
  );
}
