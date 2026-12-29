import { useNavigate } from "zmp-ui";
import type { Order } from "../../services/api";
import { useMyReviews, writePath } from "../reviews/useMyReviews";
import { isOver } from "./status";
import { useReorder } from "./useReorder";

/** Nút ở chân trang: mua lại đơn đã xong, thanh toán tiếp, cập nhật trạng thái, hủy đơn đang chờ xác nhận. */
export function OrderActions({ order, loading, onPay, onCancel, onReload }: { order: Order; loading: boolean; onPay?: () => void; onCancel?: () => void; onReload: () => void }) {
  const { reorder, busy } = useReorder();
  const navigate = useNavigate();
  const waiting = useMyReviews().waiting.filter((w) => order.items.some((i) => i.product_id === w.product_id));
  if (isOver(order)) {
    const review = order.status === "done" && waiting.length > 0;
    return (
      <>
        <button type="button" className={`btn grow${review ? " second" : ""}`} disabled={busy} onClick={() => reorder(order)}>
          {busy ? "Đang thêm vào giỏ" : "Mua lại đơn này"}
        </button>
        {review && (
          <button type="button" className="btn grow" onClick={() => navigate(waiting.length === 1 ? writePath(waiting[0].product_id) : "/danh-gia")}>
            Đánh giá
          </button>
        )}
      </>
    );
  }
  return (
    <>
      {onCancel && (
        <button type="button" className="btn second warn" onClick={onCancel}>
          Hủy đơn
        </button>
      )}
      {onPay ? (
        <button type="button" className="btn grow" disabled={loading} onClick={onPay}>
          Tiếp tục thanh toán
        </button>
      ) : (
        <button type="button" className="btn second grow" disabled={loading} onClick={onReload}>
          {loading ? "Đang cập nhật" : "Cập nhật trạng thái"}
        </button>
      )}
    </>
  );
}
