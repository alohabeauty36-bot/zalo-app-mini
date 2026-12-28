import QRCode from "qrcode";
import { useEffect, useState, type CSSProperties } from "react";
import { useLocation, useNavigate, useParams, useSnackbar } from "zmp-ui";
import { cartKey } from "../cart";
import { Bones } from "../components/Loading";
import { LoadError } from "../components/Notice";
import { Photo } from "../components/Photo";
import { Row } from "../components/Row";
import { Screen } from "../components/Screen";
import { isOver, STATUS } from "../features/orders/status";
import { useReorder } from "../features/orders/useReorder";
import { rewardValue } from "../features/points/Ticket";
import { loadStore } from "../features/store/loadStore";
import { feeText } from "../features/store/shipping";
import { useChat } from "../hooks/useChat";
import { useLoad } from "../hooks/useLoad";
import { Icon } from "../icons";
import { getOrder, pay, type Order } from "../services/api";
import { callStore, onPaymentDone } from "../services/zalo";
import { money, number } from "../utils/format";

const paymentText = (o: Order) =>
  o.payment === "paid" ? "Đã thanh toán"
  : o.payment === "refunded" ? "Đã hoàn tiền"
  : o.status === "canceled" ? "Không thu tiền"
  : o.method === "cod" ? "Trả tiền khi nhận hàng"
  : "Chờ chuyển khoản";

const HEADS: Record<Order["status"], [string, string]> = {
  new: ["Đã đặt hàng", "Cửa hàng sẽ gọi cho bạn để xác nhận."],
  confirmed: ["Đã xác nhận", "Cửa hàng đang gói hàng cho bạn."],
  shipping: ["Đang trên đường", "Bạn để ý điện thoại, người giao sẽ gọi."],
  done: ["Đã giao", "Cảm ơn bạn đã mua hàng."],
  canceled: ["Đơn đã hủy", "Muốn đặt lại thì bấm Mua lại đơn này."],
};
const STEPS = ["new", "confirmed", "shipping", "done"] as const;

export function OrderPage() {
  const { code = "" } = useParams();
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const { data: order, error, loading, reload } = useLoad(() => getOrder(code), [code], `order:${code}`);
  const store = useLoad(loadStore, [], "store");
  const { state } = useLocation();
  const chat = useChat();
  const { reorder, busy } = useReorder();
  const [settling, setSettling] = useState(false);

  // Khách vừa xong màn hình thanh toán: Zalo báo máy chủ có thể chậm vài giây, nên hỏi lại một lần sau 10 giây.
  useEffect(() => {
    let timer = 0;
    const done = () => {
      setSettling(true);
      reload();
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        setSettling(false);
        reload();
      }, 10000);
    };
    const stop = onPaymentDone(done);
    return () => {
      stop();
      clearTimeout(timer);
    };
  }, [reload]);

  // Vừa đặt xong thì trang trước là giỏ đã trống, nên quay lại danh sách đơn.
  const back = state?.placed ? () => navigate("/don-hang", { replace: true }) : true;
  if (!order) {
    return (
      <Screen title={`Đơn ${code}`} back={back}>
        {error ? <LoadError error={error} onRetry={reload} /> : <Bones />}
      </Screen>
    );
  }

  const checkout = settling ? null : order.checkout;
  const step = STEPS.indexOf(order.status as (typeof STEPS)[number]);
  const [head, sub] = HEADS[order.status];
  const askPay = () =>
    checkout && pay(checkout).catch(() => openSnackbar({ type: "error", text: "Chưa mở được màn hình thanh toán của Zalo. Thử lại hoặc gọi cửa hàng.", duration: 5000 }));
  return (
    <Screen
      title={`Đơn ${order.code}`}
      back={back}
      footer={
        isOver(order) ? (
          <button type="button" className="btn grow" disabled={busy} onClick={() => reorder(order)}>
            {busy ? "Đang thêm vào giỏ" : "Mua lại đơn này"}
          </button>
        ) : checkout ? (
          <button type="button" className="btn grow" disabled={loading} onClick={askPay}>
            Tiếp tục thanh toán
          </button>
        ) : (
          <button type="button" className="btn second grow" disabled={loading} onClick={reload}>
            {loading ? "Đang cập nhật" : "Cập nhật trạng thái"}
          </button>
        )
      }
    >
      <div className="order-head">
        {state?.placed && order.status === "new" && (
          <span className="cheer" aria-hidden="true">
            <Icon name="check" size={34} />
          </span>
        )}
        <h2>{head}</h2>
        <p>{checkout ? "Còn một bước xác nhận thanh toán trên Zalo." : order.cancel_reason ? `Lý do: ${order.cancel_reason}.` : sub}</p>
        {step >= 0 && (
          <ol className="progress">
            {STEPS.map((s, i) => (
              <li key={s} style={{ "--i": i } as CSSProperties} className={i <= step ? "passed" : ""} aria-current={i === step ? "step" : undefined}>
                <i>{i <= step && <Icon name="check" size={14} />}</i>
                {STATUS[s]}
              </li>
            ))}
          </ol>
        )}
      </div>
      <div className="stack">
        {order.bank && <Bank bank={order.bank} total={order.total} />}

        {(order.carrier || order.tracking_code) && (
          <div className="card">
            <h2>Vận đơn</h2>
            {order.carrier && <Row label="Đơn vị giao">{order.carrier}</Row>}
            {order.tracking_code && (
              <div className="copy-row">
                <span>Mã vận đơn</span>
                <b>{order.tracking_code}</b>
                <CopyButton label="mã vận đơn" value={order.tracking_code} />
              </div>
            )}
          </div>
        )}

        <div className="card">
          <h2>Món đã đặt</h2>
          {order.items.map((i) => (
            <div key={cartKey(i)} className="order-item">
              <Photo src={i.image} />
              <span>
                {i.name}
                <small>
                  {money(i.price)} x {i.quantity}
                </small>
              </span>
              <b>{money(i.price * i.quantity)}</b>
            </div>
          ))}
          <div className="totals">
            {order.reward && (
              <Row className="gift" label={order.points_used ? `${order.reward.name} (${number(order.points_used)} điểm)` : order.reward.name}>
                {rewardValue(order.reward.discount)}
              </Row>
            )}
            <Row label={order.zone ? `Phí giao hàng, ${order.zone}` : "Phí giao hàng"}>{feeText(order.shipping_fee)}</Row>
            <Row className="total" label="Tổng cộng">
              {money(order.total)}
            </Row>
            <Row label="Thanh toán">{paymentText(order)}</Row>
            <Row label="Đặt lúc">{new Date(order.created_at).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" })}</Row>
          </div>
          {order.points > 0 && order.status !== "canceled" && order.payment !== "refunded" && (
            <div className="earned">
              <Icon name="star" size={20} />
              {order.status === "done" && order.payment === "paid" ? `Đã cộng ${number(order.points)} điểm` : `Được ${number(order.points)} điểm khi hoàn tất đơn`}
            </div>
          )}
        </div>

        <div className="card">
          <h2>Người nhận</h2>
          <p>
            {order.receiver.name}, {order.receiver.phone}
          </p>
          <p className="hint">{order.receiver.address}</p>
          {order.note && <p className="hint">Ghi chú: {order.note}</p>}
        </div>

        <div className="card">
          <p className="hint">Cần đổi, hủy hoặc hỏi về đơn {order.code}</p>
          <div className="pair">
            <button type="button" className="btn second" onClick={() => chat(`Mình muốn hỏi về đơn ${order.code}.`)}>
              <Icon name="chat" size={20} /> Nhắn tin
            </button>
            {store.data?.phone && (
              <button type="button" className="btn second" onClick={() => callStore(store.data!.phone)}>
                <Icon name="call" size={20} /> Gọi
              </button>
            )}
          </div>
        </div>
      </div>
    </Screen>
  );
}

function Bank({ bank, total }: { bank: NonNullable<Order["bank"]>; total: number }) {
  const [qr, setQr] = useState("");
  useEffect(() => {
    QRCode.toDataURL(bank.qr, { width: 480, margin: 2 }).then(setQr, () => setQr(""));
  }, [bank.qr]);

  const lines: [string, string, string][] = [
    ["Số tài khoản", bank.account_no, bank.account_no],
    ["Số tiền", String(total), money(total)],
    ["Nội dung", bank.content, bank.content],
  ];
  return (
    <div className="card bank">
      <h2>Quét mã để chuyển khoản</h2>
      {qr && <img src={qr} alt={`Mã QR chuyển ${money(total)} vào tài khoản ${bank.account_no}`} />}
      <div className="center">
        <strong>{money(total)}</strong>
        <small>
          {bank.bank}, {bank.account_name}
        </small>
      </div>
      <div>
        {lines.map(([label, value, shown]) => (
          <div key={label} className="copy-row">
            <span>{label}</span>
            <b>{shown}</b>
            <CopyButton label={label.toLowerCase()} value={value} />
          </div>
        ))}
      </div>
      <p className="tip">
        Ghi đúng nội dung <b>{bank.content}</b> để cửa hàng nhận ra tiền của bạn.
      </p>
    </div>
  );
}

function CopyButton({ label, value }: { label: string; value: string }) {
  const { openSnackbar } = useSnackbar();
  const copy = async () => {
    const ok = await copyText(value);
    openSnackbar(ok ? { type: "success", text: `Đã chép ${label}` } : { type: "error", text: `Không chép được. ${value}` });
  };
  return (
    <button type="button" className="icon-btn" aria-label={`Chép ${label}`} onClick={copy}>
      <Icon name="copy" size={20} />
    </button>
  );
}

/** Một số máy chặn navigator.clipboard trong Zalo nên có cách chép cũ dự phòng. */
async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const box = document.createElement("textarea");
    box.value = value;
    box.readOnly = true;
    box.style.cssText = "position:fixed;opacity:0";
    document.body.append(box);
    box.select();
    const ok = document.execCommand("copy");
    box.remove();
    return ok;
  }
}
