import { useState } from "react";
import { useLoad } from "../../hooks/useLoad";
import { getOrders, type Order } from "../../services/api";
import { messageOf } from "../../utils/errors";
import type { OrderFilter } from "./orderFilters";

/** Đơn của một mục lọc, tải thêm từng trang. orders trống là chưa tải được trang đầu. */
export function useOrderList(filter: OrderFilter) {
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

  const { error, reload } = first;
  if (!first.data) return { error, reload };
  // Có đơn mới giữa hai lần tải thì trang sau lặp lại đơn cuối trang trước.
  const all = [...new Map([...first.data.items, ...more.items].map((o) => [o.code, o])).values()];
  // Máy chủ chưa hỗ trợ lọc thì trả mọi đơn, nên lọc lại ở đây.
  const orders = all.filter((o) => !filter.id || filter.statuses.includes(o.status));
  const hasMore = more.page < first.data.total_pages;
  return { error, reload, orders, hasMore, loadMore, moreState };
}
