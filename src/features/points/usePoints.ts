import { useLoad } from "../../hooks/useLoad";
import { getPoints, type Points } from "../../services/api";
import { useMember } from "../member/MemberProvider";

/** Điểm của khách. Chưa quan tâm Zalo OA thì trả null chứ không hỏi máy chủ, vì hỏi điểm là đăng nhập. */
export function usePoints() {
  const { followed } = useMember();
  return useLoad<Points | null>(() => (followed ? getPoints() : Promise.resolve(null)), [followed], followed ? "points" : "");
}
