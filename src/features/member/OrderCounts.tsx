import { useNavigate } from "zmp-ui";
import { Icon, type IconName } from "../../components/Icon";
import { useLoad } from "../../hooks/useLoad";
import { getOrders, type Order } from "../../services/api";
import { FILTERS } from "../orders/orderFilters";
import { useMember } from "./MemberProvider";

const ICONS: [string, IconName][] = [["cho-giao", "clock"], ["dang-giao", "truck"], ["da-giao", "box"]];

/** Lối vào từng mục đơn, kèm số đơn đang chờ và đang giao. Khách chưa có đơn (known) thì không hỏi máy chủ. */
export function OrderCounts() {
  const navigate = useNavigate();
  const { known } = useMember();
  const { data } = useLoad(() => (known ? getOrders() : Promise.resolve(null)), [known], known ? "orders:" : "");
  // Máy chủ chưa trả counts mà khách có nhiều trang đơn thì đếm sẽ thiếu, nên chỉ hiện tên mục.
  const count = (statuses: Order["status"][]) =>
    data?.counts ? statuses.reduce((sum, s) => sum + (data.counts![s] ?? 0), 0) : data?.total_pages === 1 ? data.items.filter((o) => statuses.includes(o.status)).length : 0;
  return (
    <div className="counts">
      {ICONS.map(([id, icon]) => {
        const { name, statuses } = FILTERS.find((f) => f.id === id)!;
        const n = id === "da-giao" ? 0 : count(statuses); // đơn đã xong thì không cần nhắc
        return (
          <button key={id} type="button" aria-label={n ? `${name}, ${n} đơn` : name} onClick={() => navigate(`/don-hang?loc=${id}`)}>
            <Icon name={icon} size={26} />
            {n > 0 && <b className="badge">{n > 99 ? "99+" : n}</b>}
            {name}
          </button>
        );
      })}
    </div>
  );
}
