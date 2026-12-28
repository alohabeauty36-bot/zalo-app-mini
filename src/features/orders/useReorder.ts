import { useState } from "react";
import { useNavigate, useSnackbar } from "zmp-ui";
import type { Order } from "../../services/api";
import { messageOf } from "../../utils/errors";
import { loadCart } from "../cart/cartLines";
import { useCart } from "../cart/CartProvider";

/** Mua lại: bỏ các món còn hàng của đơn cũ vào giỏ, theo giá đang bán. */
export function useReorder() {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const { add } = useCart();
  const [busy, setBusy] = useState(false);
  const reorder = async (order: Order) => {
    setBusy(true);
    try {
      const lines = await loadCart(order.items);
      const left = lines.filter((l) => l.product?.in_stock);
      const problem = left.length ? add(left.map(({ product_id, quantity, product }) => ({ product_id, variant_id: product?.variant_id, quantity }))) : "";
      if (left.length < lines.length || problem) {
        const text = problem || (left.length ? "Có món đã hết hàng nên chưa thêm vào giỏ." : "Các món trong đơn này đang hết hàng. Bạn xem món khác nhé.");
        openSnackbar({ type: "warning", text, duration: 5000 });
      }
      if (left.length) navigate("/gio-hang", { animate: false });
    } catch (e) {
      openSnackbar({ type: "error", text: messageOf(e), duration: 5000 });
    } finally {
      setBusy(false);
    }
  };
  return { reorder, busy };
}
