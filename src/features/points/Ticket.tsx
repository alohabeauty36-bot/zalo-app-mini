import type { Points } from "../../services/api";
import { money, number } from "../../utils/format";

type Reward = Points["rewards"][number];

/** Vé quà hoặc voucher, cuống vé ghi số điểm. off: chưa đổi được. */
export const Ticket = ({ reward, note, off }: { reward: Reward; note: string; off: boolean }) => (
  <>
    <span className={`stub${off ? " off" : ""}`}>
      <b>{number(reward.points)}</b>
      điểm
    </span>
    <span className="ticket-body">
      <b>{reward.name}</b>
      <small>{note}</small>
    </span>
  </>
);

export const rewardValue = (discount: number) => (discount ? `-${money(discount)}` : "Quà tặng");
