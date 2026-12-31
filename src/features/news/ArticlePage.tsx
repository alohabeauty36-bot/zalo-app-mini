import { useNavigate, useParams } from "zmp-ui";
import { Bones } from "../../components/Loading";
import { LoadError, Notice } from "../../components/Notice";
import { Screen } from "../../components/Screen";
import { useLoad } from "../../hooks/useLoad";
import { ApiError, getArticle, getArticles, type Article } from "../../services/api";
import { ArticleLink } from "./ArticleCards";
import { ArticleView } from "./ArticleView";

/** Một bài viết. Không gắn sản phẩm hay nút mua: bài thuốc kèm món đang bán là quảng cáo thực phẩm như thuốc. */
export function ArticlePage() {
  const { id = "" } = useParams();
  // Mỗi bài một lần tải riêng: bấm Đọc tiếp mà mất mạng thì báo lỗi, không để lại bài cũ dưới đường dẫn mới.
  return <OneArticle key={id} id={id} />;
}

function OneArticle({ id }: { id: string }) {
  const navigate = useNavigate();
  const { data: a, error, reload } = useLoad(() => getArticle(encodeURIComponent(id)), [id], `article:${id}`);
  const gone = error instanceof ApiError && error.code === "NOT_FOUND";
  return (
    <Screen title="Tin tức" back over={!!a}>
      {a ? (
        <ArticleView article={a}>
          <MoreArticles of={a} />
        </ArticleView>
      ) : gone ? (
        <Notice icon="doc" title="Bài viết không còn" text={error.message} action="Xem bài khác" onAction={() => navigate("/tin-tuc", { replace: true })} />
      ) : error ? (
        <LoadError error={error} onRetry={reload} />
      ) : (
        <Bones />
      )}
    </Screen>
  );
}

const MORE = 3;

/** Vài bài cùng mục để đọc tiếp. Lỗi hoặc không có bài khác thì ẩn. */
function MoreArticles({ of }: { of: Article }) {
  const { data } = useLoad(() => getArticles(1, of.topic).then((r) => r.items, () => []), [of.topic], `articles-more:${of.topic}`);
  const others = (data ?? []).filter((a) => a.id !== of.id).slice(0, MORE);
  if (!others.length) return null;
  return (
    <section className="article-list">
      <h2>Đọc tiếp</h2>
      {others.map((a) => (
        <ArticleLink key={a.id} article={a} look="row" inTopic />
      ))}
    </section>
  );
}
