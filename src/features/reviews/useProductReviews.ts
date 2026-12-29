import { useState } from "react";
import { useLoad } from "../../hooks/useLoad";
import { getReviews, type Review } from "../../services/api";
import { messageOf } from "../../utils/errors";

/** Đánh giá của một sản phẩm, tải thêm từng trang. stars: các mức sao cách nhau dấu phẩy, trống là tất cả. */
export function useProductReviews(id: string, stars: string) {
  const load = (page: number) => getReviews(encodeURIComponent(id), page, stars);
  const { data, error, reload } = useLoad(() => load(1), [], `reviews:${id}:${stars}`);
  const [more, setMore] = useState<{ items: Review[]; page: number }>({ items: [], page: 1 });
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

  // Có đánh giá mới giữa hai lần tải thì trang sau lặp lại mục cuối trang trước.
  const reviews = data && [...new Map([...data.items, ...more.items].map((r) => [r.id, r])).values()];
  return { reviews, error, reload, hasMore: !!data && more.page < data.total_pages, loadMore, moreState };
}
