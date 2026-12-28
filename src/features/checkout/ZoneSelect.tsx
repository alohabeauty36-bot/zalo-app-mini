import type { Store } from "../../services/api";
import { money } from "../../utils/format";

/** Khách tự chọn khu vực giao, chỉ dùng khi cửa hàng chưa xếp tỉnh thành cho các khu vực. zone: undefined là chưa chọn, trống là Nơi khác. */
export function ZoneSelect({ store, zone, error, onPick }: { store: Store; zone?: string; error?: string; onPick: (zone: string) => void }) {
  return (
    <label className={`field${error ? " wrong" : ""}`}>
      Khu vực giao hàng
      <select value={zone === undefined ? "?" : zone} aria-invalid={!!error} onChange={(e) => onPick(e.target.value)}>
        <option value="?" disabled>
          Chọn khu vực
        </option>
        {[...(store.shipping_zones ?? []), { name: "", fee: store.shipping_fee }].map((z) => (
          <option key={z.name} value={z.name}>
            {z.name || "Nơi khác"}, {z.fee ? `phí ${money(z.fee)}` : "miễn phí giao"}
          </option>
        ))}
      </select>
      {error && <span className="error">{error}</span>}
    </label>
  );
}
