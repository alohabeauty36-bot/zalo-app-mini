import { Screen } from "../../components/Screen";
import { Invite } from "../member/Invite";
import { useMember } from "../member/MemberProvider";
import { Balance } from "./Balance";

export function PointsPage() {
  const { followed } = useMember();
  return (
    <Screen title="Điểm" back>
      {followed ? (
        <Balance />
      ) : (
        <Invite title="Mua hàng, tích điểm, đổi quà" text="Quan tâm Zalo OA của cửa hàng để xem điểm và đổi voucher. Đơn bạn đã đặt vẫn được cộng điểm." />
      )}
    </Screen>
  );
}
