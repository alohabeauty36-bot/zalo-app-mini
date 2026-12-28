import type { ProductCard } from "../../services/api";
import { money } from "../../utils/format";

/** Các loại của một sản phẩm. Sản phẩm không chia loại thì không hiện. */
export function VariantPicker({ product: p, chosen, onPick }: { product: ProductCard; chosen?: number; onPick: (id: number) => void }) {
  if (!p.variants?.length) return null;
  return (
    <div className="variants" role="group" aria-label={p.variant_name || "Phân loại"}>
      <span>{p.variant_name || "Phân loại"}</span>
      {p.variants.map((v) => (
        <button key={v.id} type="button" aria-pressed={v.id === chosen} disabled={!v.in_stock} onClick={() => onPick(v.id)}>
          <b>{v.name}</b>
          <small>{v.in_stock ? money(v.price) : "Hết hàng"}</small>
        </button>
      ))}
    </div>
  );
}
