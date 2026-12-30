import { useNavigate } from "zmp-ui";
import type { ArticleCard } from "../../services/api";
import { Cover } from "./Cover";

export const articleDate = (a: ArticleCard) => new Date(a.published_at).toLocaleDateString("vi-VN");

/**
 * Một bài. look: lead bài mới nhất chiếm cả bề ngang, row một dòng trong danh sách, tile thẻ trượt ngang ở trang chủ.
 * inTopic: danh sách chỉ có một mục, nên không nhắc tên mục, và bài không có ảnh bìa thì hiện tóm tắt thay cho hình của mục để khỏi lặp một hình ở mọi dòng.
 */
export function ArticleLink({ article: a, look, inTopic = false }: { article: ArticleCard; look: "lead" | "row" | "tile"; inTopic?: boolean }) {
  const navigate = useNavigate();
  const covered = !inTopic || !!a.image;
  return (
    <button type="button" className={`article-${look}`} data-topic={a.topic} onClick={() => navigate(`/tin-tuc/${a.id}`)}>
      {covered && <Cover image={a.image} topic={a.topic} />}
      <span className="article-text">
        {!inTopic && <small className="topic">{a.topic_name}</small>}
        <b>{a.title}</b>
        {(look === "lead" || !covered) && a.summary && <span className="summary">{a.summary}</span>}
        <small>{articleDate(a)}</small>
      </span>
    </button>
  );
}
