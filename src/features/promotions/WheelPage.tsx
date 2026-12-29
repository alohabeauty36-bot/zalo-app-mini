import { useEffect, useRef, useState } from "react";
import { useNavigate, useSnackbar } from "zmp-ui";
import { Bones } from "../../components/Loading";
import { calm } from "../../components/motion";
import { LoadError, Notice } from "../../components/Notice";
import { Screen } from "../../components/Screen";
import { Sheet } from "../../components/Sheet";
import { ApiError, spin, type Coupon, type Store } from "../../services/api";
import { messageOf } from "../../utils/errors";
import { money } from "../../utils/format";
import { useStore } from "../store/useStore";
import { CouponTicket } from "./CouponTicket";
import { useSpins } from "./useSpins";
import { colorOf, middles, Wheel } from "./Wheel";

/** Thời gian quay, khớp với .wheel-disc.moving ở app.css. */
const SPIN_MS = 4200;
const TURNS = 5;

export function WheelPage() {
  const navigate = useNavigate();
  const store = useStore();
  const spins = useSpins();
  const error = store.error ?? spins.error;
  const reload = () => {
    store.reload();
    spins.reload();
  };
  return (
    <Screen title="Vòng quay" back>
      {store.data && !store.data.wheel ? (
        <Notice title="Vòng quay đang nghỉ" text="Bạn quay lại sau nhé. Mã đã trúng vẫn dùng được khi đặt hàng." action="Xem sản phẩm" onAction={() => navigate("/", { replace: true })} />
      ) : store.data && spins.data ? (
        <Play wheel={store.data.wheel!} orders={spins.data} onDone={spins.replace} onReload={spins.reload} />
      ) : error ? (
        <LoadError error={error} onRetry={reload} />
      ) : (
        <Bones />
      )}
    </Screen>
  );
}

function Play({ wheel: { prizes, days }, orders, onDone, onReload }: { wheel: NonNullable<Store["wheel"]>; orders: string[]; onDone: (left: string[]) => void; onReload: () => void }) {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const [busy, setBusy] = useState(false);
  const [moving, setMoving] = useState(false);
  const [angle, setAngle] = useState(0);
  const [won, setWon] = useState<Coupon>();
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const play = async () => {
    setBusy(true);
    try {
      // Kết quả do máy chủ rút, vòng quay chỉ dừng ở đúng ô đó. Mất mạng rồi bấm lại thì nhận đúng mã đã trúng.
      const coupon = await spin(orders[0]);
      const finish = () => {
        setMoving(false);
        setBusy(false);
        setWon(coupon);
        onDone(orders.slice(1));
      };
      const slot = prizes.findIndex((p) => p.discount === coupon.discount);
      if (slot < 0) return finish(); // cửa hàng vừa đổi giải: báo luôn mã, không quay vào ô sai
      setAngle((now) => (Math.ceil(now / 360) + TURNS) * 360 - middles(prizes)[slot]);
      if (calm()) return finish();
      setMoving(true);
      timer.current = window.setTimeout(finish, SPIN_MS);
    } catch (e) {
      setBusy(false);
      openSnackbar({ type: "error", text: messageOf(e), duration: 5000 });
      if (e instanceof ApiError && e.status === 409) onReload(); // mất mạng thì giữ lượt để bấm lại, vì máy chủ có thể đã rút xong mã
    }
  };

  return (
    <div className="stack">
      <Wheel prizes={prizes} angle={angle} moving={moving} />
      {orders.length || busy ? (
        <button type="button" className="btn" disabled={busy} onClick={play}>
          {busy ? "Đang quay" : `Quay ngay, còn ${orders.length} lượt`}
        </button>
      ) : (
        <div className="card">
          <h2>Bạn chưa có lượt quay</h2>
          <p className="hint">Mỗi đơn hàng đã nhận được quay một lượt, trong 14 ngày từ khi nhận.</p>
          <button type="button" className="btn second" onClick={() => navigate("/", { replace: true })}>
            Xem sản phẩm
          </button>
        </div>
      )}
      <div className="card">
        <h2>Lượt nào cũng trúng mã giảm giá</h2>
        {prizes.map((p, i) => (
          <div key={p.discount} className="odds">
            <i style={{ background: colorOf(i) }} />
            <span>
              Giảm {money(p.discount)}
              <small>Đơn từ {money(p.min_goods)}</small>
            </span>
            <b>{p.rate}%</b>
          </div>
        ))}
        <p className="hint">Số phần trăm là tỉ lệ trúng. Mã dùng cho đơn sau, trong {days} ngày từ khi quay, chỉ trên tài khoản Zalo của bạn.</p>
      </div>
      {won && (
        <Sheet title="Bạn trúng mã giảm giá" short onClose={() => setWon(undefined)}>
          <div className="stack won">
            <div className="ticket">
              <CouponTicket coupon={won} />
            </div>
            <p className="hint">Mã đã có sẵn ở màn hình Đặt hàng, bạn không cần chép lại.</p>
            <button type="button" className="btn" onClick={() => navigate("/", { replace: true })}>
              Mua sắm ngay
            </button>
          </div>
        </Sheet>
      )}
    </div>
  );
}
