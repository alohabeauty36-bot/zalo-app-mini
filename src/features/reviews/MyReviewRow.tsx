import { useNavigate } from "zmp-ui";
import { Photo } from "../../components/Photo";
import { Stars } from "../../components/Stars";
import type { MyReviewItem } from "../../services/api";
import { writePath } from "./useMyReviews";

/** Một món đã nhận, kèm nút đánh giá hoặc sửa. */
export function MyReviewRow({ item: i }: { item: MyReviewItem }) {
  const navigate = useNavigate();
  return (
    <div className="order-item my-review">
      <Photo src={i.image} />
      <span>
        <span className="one-line">{i.name}</span>
        {i.variant && <small>{i.variant}</small>}
        {i.review && <Stars value={i.review.stars} />}
        {i.review?.comment && <small className="one-line">{i.review.comment}</small>}
        {i.review?.hidden && <small className="error">Cửa hàng đã ẩn: {i.review.hidden_reason}</small>}
      </span>
      <button type="button" className="btn second small" aria-label={`${i.review ? "Sửa đánh giá" : "Đánh giá"} ${i.name}`} onClick={() => navigate(writePath(i.product_id))}>
        {i.review ? "Sửa" : "Đánh giá"}
      </button>
    </div>
  );
}
