import { Bones } from "../../components/Loading";
import { LoadError } from "../../components/Notice";
import { ReviewItem } from "./ReviewItem";
import { useProductReviews } from "./useProductReviews";

export function ReviewList({ id, stars, mine }: { id: string; stars: string; mine?: number }) {
  const { reviews, error, reload, hasMore, loadMore, moreState } = useProductReviews(id, stars);
  if (!reviews) return error ? <LoadError error={error} onRetry={reload} /> : <Bones />;
  if (!reviews.length) return <p className="none">{stars ? "Chưa có đánh giá nào ở mức sao này." : "Chưa có đánh giá nào. Khách đã nhận hàng mới đánh giá được."}</p>;
  return (
    <div className="review-list arrive">
      {reviews.map((r) => (
        <ReviewItem key={r.id} review={r} mine={r.id === mine} />
      ))}
      {hasMore && (
        <>
          {moreState.error && <p className="error">{moreState.error}</p>}
          <button type="button" className="btn second" disabled={moreState.loading} onClick={loadMore}>
            {moreState.loading ? "Đang tải" : "Xem đánh giá cũ hơn"}
          </button>
        </>
      )}
    </div>
  );
}
