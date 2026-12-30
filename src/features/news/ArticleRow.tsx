import { useNavigate } from "zmp-ui";
import { Photo } from "../../components/Photo";
import type { ArticleCard } from "../../services/api";

export const articleDate = (a: ArticleCard) => new Date(a.published_at).toLocaleDateString("vi-VN");

/** Một bài trong danh sách. Bài không có ảnh bìa thì chữ chiếm hết dòng. */
export function ArticleRow({ article: a }: { article: ArticleCard }) {
  const navigate = useNavigate();
  return (
    <button type="button" className="article-row" onClick={() => navigate(`/tin-tuc/${a.id}`)}>
      <span>
        <small className="topic">{a.topic_name}</small>
        <b>{a.title}</b>
        {a.summary && <small className="summary">{a.summary}</small>}
        <small>{articleDate(a)}</small>
      </span>
      {a.image && <Photo src={a.image} />}
    </button>
  );
}
