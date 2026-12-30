import { useLayoutEffect, useState } from "react";
import { Chips } from "../../components/Chips";
import { Bones } from "../../components/Loading";
import { LoadError, Notice } from "../../components/Notice";
import { Screen } from "../../components/Screen";
import { useLoad } from "../../hooks/useLoad";
import { getArticles } from "../../services/api";
import { ArticleRow } from "./ArticleRow";
import { useArticles } from "./useArticles";

// Giữ ngoài màn hình để đọc một bài rồi quay lại vẫn đúng mục và chỗ đang xem.
let view = { topic: "", scroll: 0 };
/** Mở từ Trang chủ, Tài khoản thì xem từ đầu. */
export const resetNews = () => void (view = { topic: "", scroll: 0 });

/** Trang Tin tức: cỏ cây, bài thuốc dân gian, sức khỏe. */
export function NewsPage() {
  const [topic, setTopic] = useState(view.topic);
  const topics = useLoad(() => getArticles(), [], "articles:").data?.topics ?? [];
  const pick = (id: string) => {
    view = { topic: id, scroll: 0 };
    setTopic(id);
  };
  useLayoutEffect(() => {
    const screen = document.querySelector(".screen")!;
    screen.scrollTop = view.scroll;
    const remember = () => void (view.scroll = screen.scrollTop);
    screen.addEventListener("scroll", remember, { passive: true });
    return () => screen.removeEventListener("scroll", remember);
  }, [topic]);
  return (
    <Screen title="Tin tức" back>
      {(topics.length > 1 || topic) && (
        <div className="review-filter">
          <Chips items={[{ id: "", name: "Tất cả" }, ...topics]} value={topic} onPick={pick} />
        </div>
      )}
      <ArticleList key={topic} topic={topic} />
    </Screen>
  );
}

function ArticleList({ topic }: { topic: string }) {
  const { articles, error, reload, hasMore, loadMore, moreState } = useArticles(topic);
  if (!articles) return error ? <LoadError error={error} onRetry={reload} /> : <Bones />;
  if (!articles.length) return <Notice icon="doc" title="Chưa có bài viết" text="Cửa hàng chưa đăng bài nào ở đây. Bạn quay lại sau nhé." />;
  return (
    <div className="article-list arrive">
      {articles.map((a) => (
        <ArticleRow key={a.id} article={a} />
      ))}
      {hasMore && (
        <>
          {moreState.error && <p className="error">{moreState.error}</p>}
          <button type="button" className="btn second" disabled={moreState.loading} onClick={loadMore}>
            {moreState.loading ? "Đang tải" : "Xem bài cũ hơn"}
          </button>
        </>
      )}
    </div>
  );
}
