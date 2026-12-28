import type { Order } from "../../services/api";

export const OrderReceiverCard = ({ order }: { order: Order }) => (
  <div className="card">
    <h2>Người nhận</h2>
    <p>
      {order.receiver.name}, {order.receiver.phone}
    </p>
    <p className="hint">{order.receiver.address}</p>
    {order.note && <p className="hint">Ghi chú: {order.note}</p>}
  </div>
);
