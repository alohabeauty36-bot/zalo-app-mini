import { useNavigate, useSnackbar } from "zmp-ui";
import { flyToBag } from "../../components/motion";
import { useCart } from "../cart/CartProvider";

/** Bỏ vào giỏ rồi báo cho khách, kèm nút mở giỏ. */
export function useAddToCart() {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const { add } = useCart();
  return (product_id: string, from: Element, quantity = 1, variant_id?: number) => {
    const problem = add([{ product_id, variant_id, quantity }]);
    if (problem) openSnackbar({ type: "warning", text: problem });
    else {
      flyToBag(from);
      openSnackbar({
        type: "success",
        text: quantity > 1 ? `Đã thêm ${quantity} món vào giỏ` : "Đã thêm vào giỏ",
        action: { text: "Xem giỏ", close: true, onClick: () => navigate("/gio-hang", { animate: false }) },
      });
    }
    return !problem;
  };
}
