import { useNavigate } from "zmp-ui";
import { Icon } from "../../components/Icon";
import { Stars } from "../../components/Stars";
import { useLoad } from "../../hooks/useLoad";
import { getReviews, type ProductCard } from "../../services/api";
import { number } from "../../utils/format";
import { ReviewItem } from "./ReviewItem";

/** Số đánh giá hiện sẵn ở trang sản phẩm. */
const SHOWN = 2;

/** Phần đánh giá ở trang sản phẩm. Máy chủ bản cũ chưa có rating thì ẩn. */
export function ProductReviews({ product: p }: { product: ProductCard }) {
  const navigate = useNavigate();
  const total = p.rating?.total ?? 0;
  const { data } = useLoad(() => (total ? getReviews(encodeURIComponent(p.id)) : Promise.resolve(null)), [p.id, total], total ? `reviews:${p.id}:` : "");
  if (!p.rating) return null;
  if (!total) {
    return (
      <div className="block product-reviews">
        <h2>Đánh giá sản phẩm</h2>
        <p className="hint">Chưa có đánh giá nào. Khách đã nhận hàng mới đánh giá được.</p>
      </div>
    );
  }
  return (
    <div className="block product-reviews">
      <button type="button" className="reviews-head" onClick={() => navigate(`/danh-gia/${encodeURIComponent(p.id)}`)}>
        <span>
          <h2>Đánh giá sản phẩm</h2>
          <span className="reviews-score">
            <Stars value={p.rating.average} /> <b>{p.rating.average.toLocaleString("vi-VN")}/5</b> <small>({number(total)} đánh giá)</small>
          </span>
        </span>
        <span className="see-all">
          Xem tất cả <Icon name="right" size={16} />
        </span>
      </button>
      {data?.items.slice(0, SHOWN).map((r) => (
        <ReviewItem key={r.id} review={r} />
      ))}
    </div>
  );
}
