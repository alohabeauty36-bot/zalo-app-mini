import { Photo } from "../../components/Photo";
import { Screen } from "../../components/Screen";
import type { MyReviewItem } from "../../services/api";
import { StarPicker } from "./StarPicker";
import { MAX_COMMENT, useReviewForm } from "./useReviewForm";

/** Chấm sao và bình luận cho một món. Chấm sao là đủ, bình luận không bắt buộc. */
export function ReviewForm({ item }: { item: MyReviewItem }) {
  const { stars, setStars, comment, setComment, hideName, setHideName, phrases, addPhrase, busy, send } = useReviewForm(item);
  return (
    <Screen
      title={item.review ? "Sửa đánh giá" : "Viết đánh giá"}
      back
      footer={
        <button type="button" className="btn grow" disabled={!stars || busy} onClick={send}>
          {busy ? "Đang gửi" : item.review ? "Lưu đánh giá" : "Gửi đánh giá"}
        </button>
      }
    >
      <div className="block order-item">
        <Photo src={item.image} />
        <span>
          {item.name}
          {item.variant && <small>{item.variant}</small>}
        </span>
      </div>
      {item.review?.hidden && <p className="block error">Cửa hàng đã ẩn đánh giá này. Lý do: {item.review.hidden_reason}. Bạn sửa lại rồi nhắn cửa hàng xem lại nhé.</p>}
      <div className="block">
        <StarPicker value={stars} onPick={setStars} />
        {stars > 0 && (
          <div className="phrases" aria-label="Thêm nhanh vào bình luận">
            {phrases.map((text) => (
              <button key={text} type="button" onClick={() => addPhrase(text)}>
                {text}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="block">
        <label className="field">
          Bình luận của bạn
          <textarea rows={5} maxLength={MAX_COMMENT} value={comment} placeholder="Không bắt buộc. Hương vị, đóng gói, giao hàng thế nào?" onChange={(e) => setComment(e.target.value)} />
          <span className="hint count">
            {comment.length}/{MAX_COMMENT}
          </span>
        </label>
        <label className="check">
          <input type="checkbox" checked={hideName} onChange={(e) => setHideName(e.target.checked)} />
          Ẩn tên của tôi khi hiển thị
        </label>
        <p className="hint">Mọi người xem sản phẩm đều đọc được đánh giá. Tên người nhận được che bớt, ví dụ L***n. Bạn đừng ghi số điện thoại, địa chỉ vào bình luận.</p>
      </div>
    </Screen>
  );
}
