import { useNavigate } from "zmp-ui";
import { Icon } from "../../components/Icon";
import { Photo } from "../../components/Photo";
import { Star } from "../../components/Stars";
import type { ProductCard } from "../../services/api";
import { number } from "../../utils/format";
import { Heart } from "../favorites/Heart";
import { saleEnds, saleOff, soldText } from "./catalog";
import { Price } from "./Price";
import { useAddToCart } from "./useAddToCart";

/** Một món trên kệ hoặc trong lưới. freeFrom: tiền hàng được miễn phí giao, món đủ mức thì có nhãn Freeship. */
export function ProductTile({ product: p, freeFrom }: { product: ProductCard; freeFrom?: number }) {
  const navigate = useNavigate();
  const addToCart = useAddToCart();
  const off = saleOff(p);
  const open = () => navigate(`/san-pham/${encodeURIComponent(p.id)}`);
  const choose = !!p.variants?.length; // phải chọn loại trước nên mở trang sản phẩm
  const sold = soldText(p);
  const ends = p.in_stock && saleEnds(p);
  return (
    <div className={`tile${p.in_stock ? "" : " out"}`}>
      <button type="button" className="tile-open" onClick={open}>
        <Photo src={p.image} id={p.id} />
        {ends && <span className="sale-ends">{ends}</span>}
        {!p.in_stock ? <span className="sold-out">Hết hàng</span> : off > 0 && <span className="sale">-{off}%</span>}
        <span className="tile-name">{p.name}</span>
        {(!!p.rating?.total || sold) && (
          <span className="tile-rating">
            {!!p.rating?.total && (
              <>
                <Star on size={13} /> {p.rating.average.toLocaleString("vi-VN")} {!sold && <small>({number(p.rating.total)})</small>}
              </>
            )}
            {sold && <small>{sold}</small>}
          </span>
        )}
        {!!freeFrom && p.price >= freeFrom && (
          <span className="free">
            <Icon name="truck" size={14} /> Freeship
          </span>
        )}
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
