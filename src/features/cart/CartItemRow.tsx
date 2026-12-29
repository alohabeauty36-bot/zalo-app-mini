import { useSnackbar } from "zmp-ui";
import { Icon } from "../../components/Icon";
import { collapse } from "../../components/motion";
import { Photo } from "../../components/Photo";
import { Stepper } from "../../components/Stepper";
import type { NewOrder, ProductCard } from "../../services/api";
import { Price } from "../product/Price";
import { MAX_QUANTITY, useCart } from "./CartProvider";

/** Một món trong giỏ. product trống là không còn bán. */
export function CartItemRow({ item, product, on, onChoose }: { item: NewOrder["items"][number]; product?: ProductCard | null; on: boolean; onChoose: (on: boolean) => void }) {
  const { openSnackbar } = useSnackbar();
  const { setQuantity } = useCart();
  const remove = async (button: Element) => {
    await collapse(button.closest<HTMLElement>(".line"));
    setQuantity(item, 0);
    openSnackbar({ type: "success", text: "Đã bỏ khỏi giỏ", action: { text: "Hoàn tác", close: true, onClick: () => setQuantity(item, item.quantity) } });
  };
  return (
    <div className={`card line${product?.in_stock ? "" : " out"}`}>
      <label className="tick">
        <input type="checkbox" aria-label={`Chọn ${product?.name ?? "sản phẩm này"}`} checked={on} onChange={(e) => onChoose(e.target.checked)} />
      </label>
      <Photo src={product?.image ?? ""} />
      <div className="line-body">
        <span>{product?.name ?? "Sản phẩm không còn bán"}</span>
        {!product?.in_stock && <span className="error">{product ? "Vừa hết hàng. " : ""}Bỏ tích hoặc xóa món này để đặt các món còn lại.</span>}
        {product && <Price of={product} />}
        <div className="line-tools">
          {product?.in_stock && <Stepper value={item.quantity} max={MAX_QUANTITY} onChange={(n) => setQuantity(item, n)} />}
          <button type="button" className="icon-btn" aria-label={`Bỏ ${product?.name ?? "sản phẩm này"}`} onClick={(e) => remove(e.currentTarget)}>
            <Icon name="bin" size={22} />
          </button>
        </div>
      </div>
    </div>
  );
}
