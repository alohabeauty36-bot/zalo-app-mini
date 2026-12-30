import { useNavigate, useParams } from "zmp-ui";
import { Bones } from "../../components/Loading";
import { LoadError, Notice } from "../../components/Notice";
import { Screen } from "../../components/Screen";
import { useLoad } from "../../hooks/useLoad";
import { ApiError, getArticle, getArticles, type Article, type ArticleBlock } from "../../services/api";
import { articleDate, ArticleLink } from "./ArticleCards";
import { Cover } from "./Cover";

/** Một bài viết. Không gắn sản phẩm hay nút mua: bài thuốc kèm món đang bán là quảng cáo thực phẩm như thuốc. */
export function ArticlePage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data: a, error, reload } = useLoad(() => getArticle(encodeURIComponent(id)), [id], `article:${id}`);
  const gone = error instanceof ApiError && error.code === "NOT_FOUND";
  return (
    <Screen key={id} title="Tin tức" back over={!!a}>
      {a ? (
        <article className="article" data-topic={a.topic}>
          <Cover image={a.image} topic={a.topic} />
          <header>
            <small className="topic">{a.topic_name}</small>
            <h1>{a.title}</h1>
            {a.summary && <p>{a.summary}</p>}
            <small>{articleDate(a)}</small>
          </header>
          <div className="article-body">
          {a.blocks.map((block, i) => (
            <Block key={i} block={block} />
          ))}
          {a.source && <p className="article-source">Nguồn tham khảo: {a.source}</p>}
          <p className="article-note">Bài viết để tham khảo, không thay lời khuyên của bác sĩ. Đang mang thai, có bệnh nền hoặc đang uống thuốc thì hỏi bác sĩ trước khi làm theo. Sản phẩm của cửa hàng là thực phẩm, không phải là thuốc và không có tác dụng thay thế thuốc chữa bệnh.</p>
          </div>
          <MoreArticles of={a} />
        </article>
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

function Block({ block: b }: { block: ArticleBlock }) {
  switch (b.type) {
    case "heading":
      return <h2>{b.text}</h2>;
    case "text":
      return <p className="prose">{b.text}</p>;
    case "list":
      return (
        <ul>
          {b.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      );
    case "image":
      return <img src={b.image} alt="" loading="lazy" onError={(e) => (e.currentTarget.hidden = true)} />;
    default:
      return null; // máy chủ bản mới hơn có loại khối app chưa biết
  }
}
