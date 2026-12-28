import { Count } from "../../components/motion";
import { money } from "../../utils/format";
import type { Totals } from "./previewTotals";

/** Tổng tiền ở chân trang giỏ hàng và đặt hàng. */
export const TotalSum = ({ totals: { askZone, fee, total } }: { totals: Totals }) => (
  <span className="sum">
    <small>{askZone && fee ? "Chưa gồm phí giao" : "Tổng cộng"}</small>
    <b>
      <Count value={total} format={money} />
    </b>
  </span>
);
