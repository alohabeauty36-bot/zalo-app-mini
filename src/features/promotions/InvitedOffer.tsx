import { Icon } from "../../components/Icon";
import type { Store } from "../../services/api";
import { money, number } from "../../utils/format";

/** Khách mở app từ link của bạn bè: nói rõ được gì và khi nào được. */
export const InvitedOffer = ({ offer }: { offer: NonNullable<Store["referral"]> }) => (
  <div className="offer">
    <Icon name="user" size={26} />
    <span>
      <b>Bạn bè giới thiệu, tặng bạn {number(offer.points)} điểm</b>
      <small>
        Đặt đơn đầu tiên{offer.min_goods > 0 && ` từ ${money(offer.min_goods)}`}, nhận hàng xong cả hai cùng được cộng điểm
      </small>
    </span>
  </div>
);
