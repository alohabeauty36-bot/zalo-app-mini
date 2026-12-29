import { Stars } from "../../components/Stars";
import type { Review } from "../../services/api";

/** Một đánh giá. mine: của chính khách đang xem. */
export function ReviewItem({ review: r, mine }: { review: Review; mine?: boolean }) {
  const name = mine ? "Bạn" : r.name || "Khách ẩn tên";
  return (
    <article className="review">
      <div className="review-by">
        <i aria-hidden="true">{name[0]}</i>
        <span>
          <b>{name}</b>
          <Stars value={r.stars} />
        </span>
      </div>
      <small>{[r.variant, new Date(r.created_at).toLocaleDateString("vi-VN")].filter(Boolean).join(" | ")}</small>
      {r.comment && <p>{r.comment}</p>}
    </article>
  );
}
