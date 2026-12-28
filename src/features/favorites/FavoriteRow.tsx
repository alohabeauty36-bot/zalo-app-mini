import { useNavigate } from "zmp-ui";
import { Photo } from "../../components/Photo";
import type { ProductCard } from "../../services/api";
import { Price } from "../product/Price";
import { useAddToCart } from "../product/useAddToCart";
import { Heart } from "./Heart";

/** Một món yêu thích. product trống là cửa hàng không còn bán. */
export function FavoriteRow({ id, product: p }: { id: string; product?: ProductCard | null }) {
  const navigate = useNavigate();
  const addToCart = useAddToCart();
  const open = () => navigate(`/san-pham/${encodeURIComponent(id)}`);
  return (
    <div className={`line${p?.in_stock ? "" : " out"}`}>
      <button type="button" disabled={!p} aria-label={p?.name} onClick={open}>
        <Photo src={p?.image ?? ""} id={id} />
      </button>
      <div className="line-body">
        <div className="line-top">
          <span>{p?.name ?? "Sản phẩm không còn bán"}</span>
          <Heart id={id} name={p?.name ?? "sản phẩm này"} />
        </div>
        <div className="line-tools">
          {p && <Price of={p} />}
          {p?.in_stock ? (
            <button type="button" className="btn second small" onClick={(e) => (p.variants?.length ? open() : addToCart(id, e.currentTarget))}>
              {p.variants?.length ? "Chọn loại" : "Thêm vào giỏ"}
            </button>
          ) : (
            <span className="error">{p ? "Tạm hết hàng" : "Bấm trái tim để bỏ khỏi danh sách."}</span>
          )}
        </div>
      </div>
    </div>
  );
}
