import type { ProductCard } from "../../services/api";
import { money } from "../../utils/format";

/** Các loại của một sản phẩm, ví dụ combo 1, 2, 3 hộp. Sản phẩm không chia loại thì không hiện. */
export function VariantPicker({ product: p, chosen, onPick }: { product: ProductCard; chosen?: number; onPick: (id: number) => void }) {
  if (!p.variants?.length) return null;
  const title = `Chọn ${(p.variant_name || "Phân loại").toLowerCase()}`;
  return (
    <div role="group" aria-label={title}>
      <h2>{title}</h2>
      <div className="variants">
        {p.variants.map((v) => (
          <button key={v.id} type="button" aria-pressed={v.id === chosen} disabled={!v.in_stock} onClick={() => onPick(v.id)}>
            <b>{v.name}</b>
            <span>{money(v.price)}</span>
            {!v.in_stock ? <small>Hết hàng</small> : !!v.old_price && <small className="less">Giảm {money(v.old_price - v.price)}</small>}
          </button>
        ))}
      </div>
    </div>
  );
}
