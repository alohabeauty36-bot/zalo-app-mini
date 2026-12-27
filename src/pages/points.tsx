import { Button, useNavigate } from "zmp-ui";
import { getPoints } from "../api";
import { FollowOA, useMember } from "../member";
import { Loading, LoadError, money, Screen, useLoad } from "../ui";

export function PointsPage() {
  const { followed } = useMember();
  if (followed) return <Balance />;
  return (
    <Screen title="Điểm" tabs>
      <FollowOA text="Quan tâm Zalo OA của cửa hàng để xem điểm, đổi quà và voucher. Đơn bạn đã đặt vẫn được cộng điểm." />
    </Screen>
  );
}

function Balance() {
  const { name } = useMember();
  const navigate = useNavigate();
  const { data, error, reload } = useLoad(getPoints);
  if (!data) {
    return (
      <Screen title="Điểm" tabs>
        {error ? <LoadError error={error} onRetry={reload} /> : <Loading />}
      </Screen>
    );
  }
  return (
    <Screen title="Điểm" tabs>
      <section className="balance">
        <span>{name ? `Điểm của ${name}` : "Điểm đang có"}</span>
        <strong>{data.points.toLocaleString("vi-VN")}</strong>
        {data.point_spend > 0 && <span>Cứ {money(data.point_spend)} tiền hàng được 1 điểm, cộng khi đơn đã giao và đã thanh toán.</span>}
      </section>
      <section>
        <h2>Quà và voucher</h2>
        {!data.rewards.length && <p className="hint">Cửa hàng chưa có quà để đổi.</p>}
        {data.rewards.map((r) => (
          <div key={r.id} className={`row reward${r.in_stock && r.points <= data.points ? "" : " off"}`}>
            <span>
              {r.name}
              <small>{!r.in_stock ? "Đã hết" : r.discount ? `Giảm ${money(r.discount)} tiền hàng` : "Quà gửi kèm đơn"}</small>
            </span>
            <b>{r.points.toLocaleString("vi-VN")} điểm</b>
          </div>
        ))}
        {data.rewards.length > 0 && (
          <>
            <p className="hint">Chọn quà hoặc voucher ở bước đặt hàng, mỗi đơn một món.</p>
            <Button fullWidth onClick={() => navigate("/gio-hang", { replace: true, animate: false })}>
              Đến giỏ hàng
            </Button>
          </>
        )}
      </section>
    </Screen>
  );
}
