import { useNavigate, useSnackbar } from "zmp-ui";
import { Icon } from "../../components/Icon";
import { flyToBag } from "../../components/motion";
import { Photo } from "../../components/Photo";
import type { ProductCard } from "../../services/api";
import { useCart } from "../cart/CartProvider";
import { Heart } from "../favorites/FavoritesProvider";
import { lineClass, lineOf, saleEnds, saleOff } from "./catalog";
import { Price } from "./Price";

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

/** Một món trên kệ hoặc trong lưới. */
export function ProductTile({ product: p }: { product: ProductCard }) {
  const navigate = useNavigate();
  const addToCart = useAddToCart();
  const off = saleOff(p);
  const open = () => navigate(`/san-pham/${encodeURIComponent(p.id)}`);
  const choose = !!p.variants?.length; // phải chọn loại trước nên mở trang sản phẩm
  const ends = p.in_stock && saleEnds(p);
  return (
    <div className={`tile ${lineClass(lineOf(p))}${p.in_stock ? "" : " out"}`}>
      <button type="button" className="tile-open" onClick={open}>
        <Photo src={p.image} id={p.id} />
        {ends && <span className="sale-ends">{ends}</span>}
        {!p.in_stock ? <span className="sold-out">Hết hàng</span> : off > 0 && <span className="sale">-{off}%</span>}
        <span className="tile-name">{p.name}</span>
      </button>
      <Heart id={p.id} name={p.name} />
      <div className="tile-foot">
        <Price of={p} />
        {p.in_stock && (
          <button type="button" className="quick-add" aria-label={choose ? `Chọn loại ${p.name}` : `Thêm ${p.name} vào giỏ`} onClick={(e) => (choose ? open() : addToCart(p.id, e.currentTarget))}>
            <span>
              <Icon name="plus" size={20} />
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
