import { useLoad } from "../../hooks/useLoad";
import { getOffers } from "../../services/api";
import { loadStore } from "../store/loadStore";
import { useMember } from "./MemberProvider";

/** Lựa chọn nhận tin ưu đãi của khách. Khách chưa đăng nhập lần nào, hoặc máy chủ bản cũ, thì trả null chứ không hỏi máy chủ. */
export function useOffers() {
  const { known } = useMember();
  return useLoad(async () => (known && (await loadStore()).offers ? getOffers() : null), [known], known ? "offers" : "");
}
