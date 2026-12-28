import { useNavigate } from "zmp-ui";
import { Photo } from "../../components/Photo";
import { keepSeen } from "../../hooks/useLoad";
import type { Order } from "../../services/api";
import { money } from "../../utils/format";
import { cartKey } from "../cart/CartProvider";
import { isOver, StatusTag } from "./status";
import { useReorder } from "./useReorder";

const PICTURES = 3;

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
          <strong>{o.code}</strong>
          <StatusTag status={o.status} />
        </span>
        <span className="order-items">
          {o.items.slice(0, PICTURES).map((i) => (
            <Photo key={cartKey(i)} src={i.image} />
          ))}
          <span>
            {o.items[0]?.name}
            {o.items.length > 1 && ` và ${o.items.length - 1} món khác`}
          </span>
        </span>
        <span className="order-end">
          <small>{new Date(o.created_at).toLocaleDateString("vi-VN")}</small>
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
