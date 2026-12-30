import { useState } from "react";
import { useLoad } from "../../hooks/useLoad";
import { getArticles, type ArticleCard } from "../../services/api";
import { messageOf } from "../../utils/errors";

/** Bài mới nhất cho trang chủ và Tài khoản. Lỗi, chưa có bài hoặc máy chủ bản cũ thì trống, nơi gọi tự ẩn. */
export const useLatestArticles = () => useLoad<ArticleCard[]>(() => getArticles().then((r) => r.items, () => []), [], "articles-latest").data ?? [];

/** Danh sách bài của một mục, tải thêm từng trang. topic trống là tất cả. */
export function useArticles(topic: string) {
  const { data, error, reload } = useLoad(() => getArticles(1, topic), [], `articles:${topic}`);
  const [more, setMore] = useState<{ items: ArticleCard[]; page: number }>({ items: [], page: 1 });
  const [moreState, setMoreState] = useState({ loading: false, error: "" });

  const loadMore = async () => {
    setMoreState({ loading: true, error: "" });
    try {
      const next = await getArticles(more.page + 1, topic);
      setMore({ items: [...more.items, ...next.items], page: next.page });
      setMoreState({ loading: false, error: "" });
    } catch (e) {
      setMoreState({ loading: false, error: messageOf(e) });
    }
  };

  // Có bài mới giữa hai lần tải thì trang sau lặp lại bài cuối trang trước.
  const articles = data && [...new Map([...data.items, ...more.items].map((a) => [a.id, a])).values()];
  return { articles, error, reload, hasMore: !!data && more.page < data.total_pages, loadMore, moreState };
}
