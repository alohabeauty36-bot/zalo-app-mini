import { useNavigate } from "zmp-ui";
import { useLoad } from "../../hooks/useLoad";
import { getOrders, type Order } from "../../services/api";
import { number } from "../../utils/format";
import { FILTERS } from "../orders/orderFilters";

const SHORTCUTS = FILTERS.filter(({ id }) => ["cho-giao", "dang-giao", "da-giao"].includes(id));

/** Số đơn ở từng bước, bấm vào thì mở danh sách đã lọc. Chỉ dùng khi khách đã có đơn (known). */
export function OrderCounts() {
  const navigate = useNavigate();
  const { data } = useLoad(() => getOrders(), [], "orders:");
  // Máy chủ chưa trả counts mà khách có nhiều trang đơn thì đếm sẽ thiếu, nên chỉ hiện tên mục.
  const count = (statuses: Order["status"][]) =>
    data?.counts ? statuses.reduce((sum, s) => sum + (data.counts![s] ?? 0), 0) : data?.total_pages === 1 ? data.items.filter((o) => statuses.includes(o.status)).length : null;
  return (
    <div className="counts">
      {SHORTCUTS.map(({ id, name, statuses }) => {
        const n = count(statuses);
        return (
          <button key={id} type="button" className={n ? "some" : ""} onClick={() => navigate(`/don-hang?loc=${id}`, { animate: false })}>
            {n !== null && <strong>{number(n)}</strong>}
            {name}
          </button>
        );
      })}
    </div>
  );
}
