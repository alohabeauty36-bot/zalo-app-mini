import { Icon } from "../../components/Icon";
import { money } from "../../utils/format";
import type { FirstOrder } from "../store/firstOrder";

/** Ưu đãi cho đơn đầu tiên. */
export const FirstOrderOffer = ({ offer }: { offer: FirstOrder }) => (
  <div className="offer">
    <Icon name="gift" size={26} />
    <span>
      <b>Giảm {money(offer.discount)} cho đơn đầu tiên</b>
      <small>Tự trừ khi tiền hàng từ {money(offer.min_goods)}</small>
    </span>
  </div>
);
