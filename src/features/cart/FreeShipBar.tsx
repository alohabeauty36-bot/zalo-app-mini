import { Icon } from "../../components/Icon";
import type { Store } from "../../services/api";
import { money } from "../../utils/format";

/** Còn thiếu bao nhiêu để được miễn phí giao. goods: tiền hàng sau khi giảm. Cửa hàng không có mức miễn phí thì ẩn. */
export function FreeShipBar({ store: { free_ship_from: from }, goods }: { store: Store; goods: number }) {
  if (!from) return null;
  const missing = from - goods;
  return (
    <div className="free-ship">
      <p>
        <Icon name="truck" size={20} />
        {missing <= 0 ? "Đơn này được miễn phí giao hàng" : goods ? `Mua thêm ${money(missing)} để được miễn phí giao` : `Miễn phí giao cho đơn từ ${money(from)}`}
      </p>
      <i>
        <i style={{ transform: `scaleX(${Math.min(goods / from, 1)})` }} />
      </i>
    </div>
  );
}
