import type { ProductCard } from "../../services/api";
import { money } from "../../utils/format";

/** Các loại khác giá nhau thì giá ở danh sách là giá thấp nhất. */
export const manyPrices = (p: ProductCard) => new Set(p.variants?.map((v) => v.price)).size > 1;

/** Giá bán, kèm giá gốc gạch ngang khi đang giảm. */
export const Price = ({ of: p }: { of: ProductCard }) => (
  <span className="price-now">
    {manyPrices(p) && <small>Từ</small>}
    <b className={`price${p.old_price ? " on-sale" : ""}`}>{money(p.price)}</b>
    {!!p.old_price && <s aria-label={`Giá gốc ${money(p.old_price)}`}>{money(p.old_price)}</s>}
  </span>
);
