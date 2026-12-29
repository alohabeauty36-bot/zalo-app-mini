import { keepSeen, useLoad } from "../../hooks/useLoad";
import { getMyReviews, type MyReviewItem } from "../../services/api";
import { useMember } from "../member/MemberProvider";

const KEY = "my-reviews";

/** Món khách đã nhận và đánh giá đã viết. Khách chưa có đơn (known) thì không hỏi máy chủ. Máy chủ bản cũ trả lỗi, khi đó items trống. */
export function useMyReviews() {
  const { known } = useMember();
  const { data: items, error, reload } = useLoad(() => (known ? getMyReviews().then((r) => r.items) : Promise.resolve<MyReviewItem[]>([])), [known], known ? KEY : "");
  return { items, waiting: items?.filter((i) => !i.review) ?? [], error, reload, known };
}

/** Vừa gửi xong thì các màn hình khác hiện ngay, không chờ tải lại. */
export const keepMyReviews = (items: MyReviewItem[]) => keepSeen(KEY, items);

export const writePath = (productId: string) => `/viet-danh-gia/${encodeURIComponent(productId)}`;
