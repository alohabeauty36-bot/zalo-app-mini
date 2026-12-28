import { Icon } from "../../components/Icon";
import type { Store } from "../../services/api";
import { money } from "../../utils/format";
import { Logo } from "./Logo";

const shippingText = ({ shipping_fee, shipping_zones = [], free_ship_from }: Store) => {
  const fees = [shipping_fee, ...shipping_zones.map((z) => z.fee)];
  const low = Math.min(...fees);
  const high = Math.max(...fees);
  if (!high) return ", không tính phí giao";
  if (free_ship_from) return `, miễn phí giao từ ${money(free_ship_from)}`;
  return low === high ? `, phí ${money(low)} mọi đơn` : `, phí từ ${money(low)}`;
};

/** Tên cửa hàng và ô tìm ở đầu trang chủ. waiting: đang hỏi máy chủ thông tin cửa hàng. */
export function ShopHead({ store, waiting, word, onSearch }: { store?: Store; waiting: boolean; word: string; onSearch: (word: string) => void }) {
  return (
    <div className="shop-head">
      <div className="shop-name">
        <Logo src={store?.logo} waiting={waiting} />
        <div>
          <h1>{store?.name || "Cửa hàng"}</h1>
          <p>Giao tận nơi{store && shippingText(store)}</p>
        </div>
      </div>
      <label className="search">
        <Icon name="search" size={20} />
        <input
          type="search"
          enterKeyHint="search"
          aria-label="Tìm sản phẩm"
          placeholder="Tìm sản phẩm"
          value={word}
          onChange={(e) => onSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        />
      </label>
    </div>
  );
}
