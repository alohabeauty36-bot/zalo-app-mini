import { useLoad } from "../../hooks/useLoad";
import { getCoupons, type Coupon } from "../../services/api";
import { useMember } from "../member/MemberProvider";

/** Mã giảm giá khách chọn được. null là máy chủ bản cũ chưa có hoặc đang lỗi: ẩn phần mã, việc mua hàng vẫn chạy. */
export function useCoupons() {
  const { known } = useMember();
  return useLoad<Coupon[] | null>(() => getCoupons(known).then((r) => r.items, () => null), [known], "coupons");
}
