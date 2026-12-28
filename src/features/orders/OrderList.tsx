import { useNavigate } from "zmp-ui";
import { Bones } from "../../components/Loading";
import { LoadError, Notice } from "../../components/Notice";
import { OrderCard } from "./OrderCard";
import type { OrderFilter } from "./orderFilters";
import { useOrderList } from "./useOrderList";

export function OrderList({ filter }: { filter: OrderFilter }) {
  const navigate = useNavigate();
  const { orders, error, reload, hasMore, loadMore, moreState } = useOrderList(filter);
  if (!orders) return error ? <LoadError error={error} onRetry={reload} /> : <Bones />;
  if (!orders.length && !filter.id) {
    return (
      <Notice
        title="Chưa có đơn nào"
        text="Đơn bạn đặt sẽ hiện ở đây để bạn theo dõi."
        action="Xem sản phẩm"
        onAction={() => navigate("/", { replace: true, animate: false })}
      />
    );
  }
  return (
    <div className="stack arrive">
      {!orders.length && <p className="none">{hasMore ? "Chưa thấy đơn nào ở mục này trong các đơn gần đây." : "Không có đơn nào ở mục này."}</p>}
      {orders.map((o) => (
        <OrderCard key={o.code} order={o} />
      ))}
      {hasMore && (
        <>
          {moreState.error && <p className="error">{moreState.error}</p>}
          <button type="button" className="btn second" disabled={moreState.loading} onClick={loadMore}>
            {moreState.loading ? "Đang tải" : "Xem đơn cũ hơn"}
          </button>
        </>
      )}
    </div>
  );
}
