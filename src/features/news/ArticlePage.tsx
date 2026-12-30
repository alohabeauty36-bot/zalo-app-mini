import { useNavigate, useParams } from "zmp-ui";
import { Bones } from "../../components/Loading";
import { LoadError, Notice } from "../../components/Notice";
import { Photo } from "../../components/Photo";
import { Screen } from "../../components/Screen";
import { useLoad } from "../../hooks/useLoad";
import { ApiError, getArticle, type ArticleBlock } from "../../services/api";
import { articleDate } from "./ArticleRow";

/** Một bài viết. Không gắn sản phẩm hay nút mua: bài thuốc kèm món đang bán là quảng cáo thực phẩm như thuốc. */
export function ArticlePage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data: a, error, reload } = useLoad(() => getArticle(encodeURIComponent(id)), [id], `article:${id}`);
  const gone = error instanceof ApiError && error.code === "NOT_FOUND";
  return (
    <Screen title="Tin tức" back>
      {a ? (
        <article className="article arrive">
          <small className="topic">{a.topic_name}</small>
          <h1>{a.title}</h1>
          <small>{articleDate(a)}</small>
          {a.image && <Photo src={a.image} />}
          {a.blocks.map((block, i) => (
            <Block key={i} block={block} />
          ))}
          {a.source && <p className="hint">Nguồn tham khảo: {a.source}</p>}
          <p className="article-note">Bài viết để tham khảo, không thay lời khuyên của bác sĩ. Đang mang thai, có bệnh nền hoặc đang uống thuốc thì hỏi bác sĩ trước khi làm theo. Sản phẩm của cửa hàng là thực phẩm, không phải là thuốc và không có tác dụng thay thế thuốc chữa bệnh.</p>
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
