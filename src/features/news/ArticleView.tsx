import type { ReactNode } from "react";
import type { Article, ArticleBlock } from "../../services/api";
import { articleDate } from "./ArticleCards";
import { Cover } from "./Cover";

/** Trọn một bài, dùng ở trang bài viết và ở bảng phủ trên trang sản phẩm. children: phần nối sau bài. */
export function ArticleView({ article: a, children }: { article: Article; children?: ReactNode }) {
  return (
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
      {children}
    </article>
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
