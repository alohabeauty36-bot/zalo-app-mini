import { useNavigate, useParams } from "zmp-ui";
import { Bones } from "../../components/Loading";
import { LoadError, Notice } from "../../components/Notice";
import { Screen } from "../../components/Screen";
import { ReviewForm } from "./ReviewForm";
import { useMyReviews } from "./useMyReviews";

export function WriteReviewPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { items, error, reload } = useMyReviews();
  const item = items?.find((i) => i.product_id === id);
  if (item) return <ReviewForm key={id} item={item} />;
  return (
    <Screen title="Viết đánh giá" back>
      {items ? (
        <Notice title="Chưa đánh giá được" text="Bạn đánh giá được sau khi đã nhận món này và cửa hàng đã chuyển đơn sang Đã giao." action="Xem đơn mua" onAction={() => navigate("/don-hang", { replace: true })} />
      ) : error ? (
        <LoadError error={error} onRetry={reload} />
      ) : (
        <Bones />
      )}
    </Screen>
  );
}
