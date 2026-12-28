import { useState } from "react";
import { useLocation, useNavigate } from "zmp-ui";
import { Chips } from "../../components/Chips";
import { Bones } from "../../components/Loading";
import { LoadError, Notice } from "../../components/Notice";
import { Photo } from "../../components/Photo";
import { Screen } from "../../components/Screen";
import { keepSeen, useLoad } from "../../hooks/useLoad";
import { getOrders, type Order } from "../../services/api";
import { messageOf } from "../../utils/errors";
import { money } from "../../utils/format";
import { cartKey } from "../cart/CartProvider";
import { Invite, useMember } from "../member/MemberProvider";
import { isOver, StatusTag } from "./status";
import { useReorder } from "./useReorder";

type Filter = { id: string; name: string; statuses: Order["status"][] };
const FILTERS: Filter[] = [
  { id: "", name: "Tất cả", statuses: [] },
  { id: "cho-giao", name: "Chờ giao", statuses: ["new", "confirmed"] },
  { id: "dang-giao", name: "Đang giao", statuses: ["shipping"] },
  { id: "da-giao", name: "Đã giao", statuses: ["done"] },
  { id: "da-huy", name: "Đã hủy", statuses: ["canceled"] },
];

export function OrdersPage() {
  const { known } = useMember();
  const navigate = useNavigate();
  const { search } = useLocation();
  if (!known) {
    return (
      <Screen title="Đơn hàng" tabs>
        <Invite title="Xem lại đơn đã đặt" text="Đơn bạn đặt sẽ hiện ở đây. Đã đặt trước đó thì bấm Quan tâm Zalo OA để xem lại." />
      </Screen>
    );
  }
  const id = new URLSearchParams(search).get("loc") ?? "";
  const filter = FILTERS.find((f) => f.id === id) ?? FILTERS[0];
  const pick = (to: string) => navigate(`/don-hang${to && `?loc=${to}`}`, { replace: true, animate: false });
  return (
    <Screen title={filter.id === "da-giao" ? "Lịch sử mua hàng" : "Đơn hàng"} tabs>
      <Chips items={FILTERS} value={filter.id} onPick={pick} />
      <Orders key={filter.id} filter={filter} />
    </Screen>
  );
}

function Orders({ filter }: { filter: Filter }) {
  const navigate = useNavigate();
  const load = (page: number) => getOrders(page, filter.statuses.join(","));
  const first = useLoad(() => load(1), [], `orders:${filter.id}`);
  const [more, setMore] = useState<{ items: Order[]; page: number }>({ items: [], page: 1 });
  const [moreState, setMoreState] = useState({ loading: false, error: "" });

  const loadMore = async () => {
    setMoreState({ loading: true, error: "" });
    try {
      const next = await load(more.page + 1);
      setMore({ items: [...more.items, ...next.items], page: next.page });
      setMoreState({ loading: false, error: "" });
    } catch (e) {
      setMoreState({ loading: false, error: messageOf(e) });
    }
  };

  if (!first.data) return first.error ? <LoadError error={first.error} onRetry={first.reload} /> : <Bones />;
  // Có đơn mới giữa hai lần tải thì trang sau lặp lại đơn cuối trang trước.
  const all = [...new Map([...first.data.items, ...more.items].map((o) => [o.code, o])).values()];
  // Máy chủ chưa hỗ trợ lọc thì trả mọi đơn, nên lọc lại ở đây.
  const orders = all.filter((o) => !filter.id || filter.statuses.includes(o.status));
  const hasMore = more.page < first.data.total_pages;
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

const PICTURES = 3;

function OrderCard({ order: o }: { order: Order }) {
  const navigate = useNavigate();
  const { reorder, busy } = useReorder();
  return (
    <div className="card order">
      <button type="button" onClick={() => {
          keepSeen(`order:${o.code}`, o);
          navigate(`/don-hang/${o.code}`);
        }}>
        <span className="order-top">
          <strong>{o.code}</strong>
          <StatusTag status={o.status} />
        </span>
        <span className="order-items">
          {o.items.slice(0, PICTURES).map((i) => (
            <Photo key={cartKey(i)} src={i.image} />
          ))}
          <span>
            {o.items[0]?.name}
            {o.items.length > 1 && ` và ${o.items.length - 1} món khác`}
          </span>
        </span>
        <span className="order-end">
          <small>{new Date(o.created_at).toLocaleDateString("vi-VN")}</small>
          <b className="price">{money(o.total)}</b>
        </span>
      </button>
      {isOver(o) && (
        <button type="button" className="btn second" disabled={busy} onClick={() => reorder(o)}>
          {busy ? "Đang thêm vào giỏ" : "Mua lại"}
        </button>
      )}
    </div>
  );
}
