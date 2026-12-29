import { useState } from "react";
import { useNavigate, useParams } from "zmp-ui";
import { Chips } from "../../components/Chips";
import { Screen } from "../../components/Screen";
import { useLoad } from "../../hooks/useLoad";
import { getReviews } from "../../services/api";
import { ReviewList } from "./ReviewList";
import { ReviewSummary } from "./ReviewSummary";
import { useMyReviews, writePath } from "./useMyReviews";

const LEVELS = [
  { id: "", name: "Tất cả" },
  { id: "5", name: "5 sao" },
  { id: "4", name: "4 sao" },
  { id: "3,2,1", name: "3 sao trở xuống" },
];

/** Mọi đánh giá của một sản phẩm. Khách đã nhận món này thì có nút viết hoặc sửa. */
export function ReviewsPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [stars, setStars] = useState("");
  const { data } = useLoad(() => getReviews(encodeURIComponent(id)), [id], `reviews:${id}:`);
  const mine = useMyReviews().items?.find((i) => i.product_id === id);
  return (
    <Screen
      title="Đánh giá"
      back
      footer={
        mine && (
          <button type="button" className="btn grow" onClick={() => navigate(writePath(id))}>
            {mine.review ? "Sửa đánh giá của bạn" : "Viết đánh giá"}
          </button>
        )
      }
    >
      {data && <ReviewSummary summary={data.summary} />}
      <div className="review-filter">
        <Chips items={LEVELS} value={stars} onPick={setStars} />
      </div>
      <ReviewList key={stars} id={id} stars={stars} mine={mine?.review?.id} />
    </Screen>
  );
}
