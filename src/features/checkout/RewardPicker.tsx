import { Icon } from "../../components/Icon";
import { Loading } from "../../components/Loading";
import { PartError } from "../../components/Notice";
import type { Points } from "../../services/api";
import { number } from "../../utils/format";
import { FollowButton } from "../member/FollowButton";
import { useMember } from "../member/MemberProvider";
import { Ticket } from "../points/Ticket";
import type { usePoints } from "../points/usePoints";

type Choice = { goods: number; chosen?: number; onChoose: (id?: number) => void };

/** Đổi điểm lấy một quà hoặc voucher cho đơn này. Chưa quan tâm Zalo OA thì mời quan tâm. */
export function RewardPicker({ points, ...choice }: { points: ReturnType<typeof usePoints> } & Choice) {
  const { followed } = useMember();
  return (
    <div className="card">
      <h2>Đổi điểm cho đơn này</h2>
      {!followed ? (
        <>
          <p className="hint">Quan tâm Zalo OA để dùng điểm đổi quà và voucher. Không quan tâm vẫn đặt hàng được.</p>
          <FollowButton secondary />
        </>
      ) : points.data ? (
        <Rewards data={points.data} {...choice} />
      ) : points.error ? (
        <PartError error={points.error} onRetry={points.reload} />
      ) : (
        <Loading />
      )}
    </div>
  );
}

function Rewards({ data, goods, chosen, onChoose }: { data: Points } & Choice) {
  if (!data.rewards.length) return <p className="hint">Bạn có {number(data.points)} điểm. Cửa hàng chưa có quà để đổi.</p>;
  return (
    <>
      <p className="hint">Bạn có {number(data.points)} điểm. Mỗi đơn đổi một món, bấm lần nữa để bỏ chọn.</p>
      {data.rewards.map((r) => {
        const missing = r.points - data.points;
        const reason = !r.in_stock ? "Đã hết" : missing > 0 ? `Còn thiếu ${number(missing)} điểm` : r.discount >= goods ? "Cần mua thêm hàng" : "";
        const on = r.id === chosen;
        return (
          <button key={r.id} type="button" className="ticket" aria-pressed={on} disabled={!!reason} onClick={() => onChoose(on ? undefined : r.id)}>
            <Ticket reward={r} off={!!reason} note={reason || (r.discount ? "Giảm thẳng vào tiền hàng" : "Quà gửi kèm đơn")} />
            {on && <Icon name="check" />}
          </button>
        );
      })}
    </>
  );
}
