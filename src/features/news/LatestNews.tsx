import { useNavigate } from "zmp-ui";
import { Icon } from "../../components/Icon";
import { ArticleLink } from "./ArticleCards";
import { resetNews } from "./NewsPage";
import { useLatestArticles } from "./useArticles";

const ON_HOME = 6;

/** Dải bài mới nhất ở trang chủ. Chưa có bài thì ẩn. */
export function LatestNews() {
  const navigate = useNavigate();
  const articles = useLatestArticles();
  if (!articles.length) return null;
  const openAll = () => {
    resetNews();
    navigate("/tin-tuc");
  };
  return (
    <section className="shelf">
      <div className="shelf-head">
        <h2>Tin tức</h2>
        <button type="button" onClick={openAll}>
          Xem hết <Icon name="right" size={16} />
        </button>
      </div>
      <div className="shelf-row">
        {articles.slice(0, ON_HOME).map((a) => (
          <ArticleLink key={a.id} article={a} look="tile" />
        ))}
      </div>
    </section>
  );
}
