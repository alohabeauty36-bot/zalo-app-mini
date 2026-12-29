import { useLoad } from "../../hooks/useLoad";
import { getSpins } from "../../services/api";
import { useMember } from "../member/MemberProvider";
import { loadStore } from "../store/loadStore";

/** Mã các đơn còn lượt quay. Chưa đăng nhập hoặc cửa hàng không mở vòng quay thì trống, không hỏi máy chủ. */
export function useSpins() {
  const { known } = useMember();
  return useLoad<string[]>(async () => (known && (await loadStore()).wheel ? (await getSpins()).orders : []), [known], known ? "spins" : "");
}
