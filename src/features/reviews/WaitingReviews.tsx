import { MenuRow } from "../../components/MenuRow";
import { useNavigate } from "zmp-ui";
import { MyReviewRow } from "./MyReviewRow";
import { useMyReviews } from "./useMyReviews";

/** Số món hiện sẵn ở tab Tài khoản. */
const SHOWN = 2;

/** Thẻ nhắc đánh giá ở tab Tài khoản. Khách chưa nhận món nào thì ẩn. */
export function WaitingReviews() {
  const navigate = useNavigate();
  const { items, waiting } = useMyReviews();
  if (!items?.length) return null;
  const about = waiting.length > SHOWN ? `Còn ${waiting.length - SHOWN} món khác chờ đánh giá` : "Xem và sửa đánh giá đã viết";
  return (
    <div className="card waiting-reviews">
      <h2>{waiting.length ? "Chờ bạn đánh giá" : "Đánh giá"}</h2>
      {waiting.slice(0, SHOWN).map((i) => (
        <MyReviewRow key={i.product_id} item={i} />
      ))}
      <MenuRow icon="star" name="Đánh giá của tôi" about={about} onClick={() => navigate("/danh-gia")} />
    </div>
  );
}
