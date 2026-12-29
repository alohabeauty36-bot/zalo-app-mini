import { useNavigate } from "zmp-ui";
import { Bones } from "../../components/Loading";
import { Count } from "../../components/motion";
import { LoadError } from "../../components/Notice";
import { useLoad } from "../../hooks/useLoad";
import { getPoints } from "../../services/api";
import { money, number } from "../../utils/format";
import { useMember } from "../member/MemberProvider";
import { CouponTicket } from "../promotions/CouponTicket";
import { useCoupons } from "../promotions/useCoupons";
import { Ticket } from "./Ticket";
import { TierCard } from "./TierCard";

/** Số điểm, hạng thành viên, mã giảm giá và các quà đổi được. Chỉ dùng khi khách đã quan tâm OA. */
export function Balance() {
  const { name } = useMember();
  const navigate = useNavigate();
  const { data, error, reload } = useLoad(getPoints, [], "points");
  const coupons = useCoupons().data;
  if (!data) return error ? <LoadError error={error} onRetry={reload} /> : <Bones />;
  return (
    <div className="stack">
      <div className="balance">
        <b>{name ? `Điểm của ${name}` : "Điểm của bạn"}</b>
        <strong>
          <Count value={data.points} start={0} format={number} />
        </strong>
        {data.point_spend > 0 && <span>Cứ {money(data.point_spend)} tiền hàng được 1 điểm, cộng khi đơn đã giao và đã thanh toán.</span>}
      </div>
      {data.tier && <TierCard tier={data.tier} />}
      {!!coupons?.length && (
        <>
          <h2>Mã giảm giá của bạn</h2>
          {coupons.map((c) => (
            <div key={c.code} className="ticket">
              <CouponTicket coupon={c} />
            </div>
          ))}
        </>
      )}
      <h2>Quà và voucher</h2>
      {!data.rewards.length && <p className="hint">Cửa hàng chưa có quà để đổi. Điểm của bạn vẫn được giữ.</p>}
      {data.rewards.map((r) => {
        const gift = r.discount ? `Giảm ${money(r.discount)} tiền hàng` : "Quà gửi kèm đơn";
        const missing = r.points - data.points;
        const reason = !r.in_stock ? "Đã hết" : missing > 0 ? `Còn thiếu ${number(missing)} điểm` : "";
        return (
          <div key={r.id} className="ticket">
            <Ticket reward={r} off={!!reason} note={reason ? `${gift}. ${reason}` : gift} />
          </div>
        );
      })}
      {data.rewards.length > 0 && (
        <button type="button" className="btn" onClick={() => navigate("/gio-hang", { animate: false })}>
          Chọn quà khi đặt hàng
        </button>
      )}
    </div>
  );
}
