import { useNavigate } from "zmp-ui";
import { Photo } from "../../components/Photo";
import { keepSeen } from "../../hooks/useLoad";
import type { Order } from "../../services/api";
import { money } from "../../utils/format";
import { cartKey } from "../cart/CartProvider";
import { isOver, StatusText } from "./status";
import { useReorder } from "./useReorder";

/** Số món hiện sẵn, còn lại xem ở chi tiết đơn. */
const SHOWN = 2;

/** Một đơn trong danh sách. */
export function OrderCard({ order: o }: { order: Order }) {
  const navigate = useNavigate();
  const { reorder, busy } = useReorder();
  const open = () => {
    keepSeen(`order:${o.code}`, o); // chi tiết đơn hiện ngay, không phải chờ tải
    navigate(`/don-hang/${o.code}`);
  };
  return (
    <div className="card order">
      <button type="button" onClick={open}>
        <span className="order-top">
          <span>Đơn {o.code}</span>
          <StatusText status={o.status} />
        </span>
        {o.items.slice(0, SHOWN).map((i) => (
          <span key={cartKey(i)} className="order-item">
            <Photo src={i.image} />
            <span>
              <span className="one-line">{i.name}</span>
              <small>Số lượng {i.quantity}</small>
            </span>
            <b>{money(i.price * i.quantity)}</b>
          </span>
        ))}
        {o.items.length > SHOWN && <small>Còn {o.items.length - SHOWN} món khác</small>}
        <span className="order-end">
          <small>Đặt ngày {new Date(o.created_at).toLocaleDateString("vi-VN")}</small>
          <b className="price">{money(o.total)}</b>
        </span>
      </button>
      {isOver(o) && (
        <button type="button" className="btn second" disabled={busy} onClick={() => reorder(o)}>
          {busy ? "Đang thêm vào giỏ" : "Mua lại"}
        </button>
      )}
    </div>
  );
}
