import { useLayoutEffect, useState } from "react";
import { Chips } from "../../components/Chips";
import { Bones } from "../../components/Loading";
import { LoadError, Notice } from "../../components/Notice";
import { Screen } from "../../components/Screen";
import { useLoad } from "../../hooks/useLoad";
import { getArticles } from "../../services/api";
import { ArticleLink } from "./ArticleCards";
import { lookOf, TopicArt } from "./topics";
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
  const name = topics.find((t) => t.id === topic)?.name;
  return (
    <Screen title="Tin tức" back under={(topics.length > 1 || topic) && <Chips items={[{ id: "", name: "Tất cả" }, ...topics]} value={topic} onPick={pick} />}>
      {name && (
        <div className="topic-band" data-topic={topic}>
          <div>
            <h2>{name}</h2>
            <p>{lookOf(topic).about}</p>
          </div>
          <TopicArt topic={topic} />
        </div>
      )}
      <ArticleList key={topic} topic={topic} />
    </Screen>
  );
}

/** Xem tất cả thì bài mới nhất đứng đầu thật to; trong một mục đã có dải màu của mục nên mọi bài đều nhau. */
function ArticleList({ topic }: { topic: string }) {
  const { articles, error, reload, hasMore, loadMore, moreState } = useArticles(topic);
  if (!articles) return error ? <LoadError error={error} onRetry={reload} /> : <Bones />;
  if (!articles.length) return <Notice icon="doc" title="Chưa có bài viết" text="Cửa hàng chưa đăng bài nào ở đây. Bạn quay lại sau nhé." />;
  const rows = topic ? articles : articles.slice(1);
  return (
    <div className="arrive">
      {!topic && <ArticleLink article={articles[0]} look="lead" />}
      {rows.length > 0 && (
        <div className="article-list">
          {rows.map((a) => (
            <ArticleLink key={a.id} article={a} look="row" inTopic={!!topic} />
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
      )}
    </div>
  );
}
