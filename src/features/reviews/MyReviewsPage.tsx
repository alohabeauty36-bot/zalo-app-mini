import { useNavigate } from "zmp-ui";
import { Bones } from "../../components/Loading";
import { LoadError, Notice } from "../../components/Notice";
import { Screen } from "../../components/Screen";
import { Invite } from "../member/Invite";
import { MyReviewRow } from "./MyReviewRow";
import { useMyReviews } from "./useMyReviews";

/** Món chờ khách đánh giá và các đánh giá đã viết. */
export function MyReviewsPage() {
  const navigate = useNavigate();
  const { items, waiting, error, reload, known } = useMyReviews();
  const written = items?.filter((i) => i.review) ?? [];
  return (
    <Screen title="Đánh giá của tôi" back>
      {!known ? (
        <Invite title="Đánh giá món đã nhận" text="Đã đặt hàng trước đó thì bấm Quan tâm Zalo OA để thấy các món chờ đánh giá." />
      ) : !items ? (
        error ? <LoadError error={error} onRetry={reload} /> : <Bones />
      ) : !items.length ? (
        <Notice title="Chưa có món nào để đánh giá" text="Nhận hàng xong, món bạn mua sẽ hiện ở đây." action="Xem đơn mua" onAction={() => navigate("/don-hang", { replace: true })} />
      ) : (
        <div className="stack arrive">
          {[["Chờ bạn đánh giá", waiting] as const, ["Đã đánh giá", written] as const].map(
            ([title, list]) =>
              list.length > 0 && (
                <div key={title} className="card">
                  <h2>{title}</h2>
                  {list.map((i) => (
                    <MyReviewRow key={i.product_id} item={i} />
                  ))}
                </div>
              ),
          )}
        </div>
      )}
    </Screen>
  );
}
