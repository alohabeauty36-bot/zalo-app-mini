import { useState } from "react";
import { useNavigate, useSnackbar } from "zmp-ui";
import { sendReview, type MyReviewItem } from "../../services/api";
import { messageOf } from "../../utils/errors";
import { keepMyReviews, useMyReviews } from "./useMyReviews";

export const MAX_COMMENT = 500;
const GOOD = ["Đúng mô tả", "Chất lượng tốt", "Đóng gói đẹp", "Giao nhanh", "Đáng tiền"];
const BAD = ["Khác mô tả", "Chất lượng chưa tốt", "Đóng gói chưa kỹ", "Giao chậm", "Giá hơi cao"];

export function useReviewForm(item: MyReviewItem) {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const { items } = useMyReviews();
  const [stars, setStars] = useState(item.review?.stars ?? 0);
  const [comment, setComment] = useState(item.review?.comment ?? "");
  const [hideName, setHideName] = useState(item.review?.hide_name ?? false);
  const [busy, setBusy] = useState(false);

  // Câu bấm nhanh được chép vào ô bình luận, khách sửa tiếp được. Câu nào có rồi thì không gợi ý nữa.
  const phrases = (stars > 3 ? GOOD : BAD).filter((text) => !comment.includes(text));
  const addPhrase = (text: string) => setComment((old) => `${old.trim() ? `${old.trimEnd()}${/[.!?]$/.test(old.trimEnd()) ? "" : "."} ` : ""}${text}.`.slice(0, MAX_COMMENT));

  const send = async () => {
    setBusy(true);
    try {
      const review = await sendReview({ product_id: item.product_id, stars, comment, hide_name: hideName });
      if (items) keepMyReviews(items.map((i) => (i.product_id === item.product_id ? { ...i, review } : i)));
      openSnackbar({ type: "success", text: item.review ? "Đã lưu đánh giá của bạn" : "Cảm ơn bạn đã đánh giá" });
      navigate(-1);
    } catch (e) {
      openSnackbar({ type: "error", text: messageOf(e), duration: 5000 });
      setBusy(false);
    }
  };
  return { stars, setStars, comment, setComment, hideName, setHideName, phrases, addPhrase, busy, send };
}
