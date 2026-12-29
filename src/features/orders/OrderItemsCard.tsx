import { Icon } from "../../components/Icon";
import { Photo } from "../../components/Photo";
import { Row } from "../../components/Row";
import type { Order } from "../../services/api";
import { money, number } from "../../utils/format";
import { cartKey } from "../cart/CartProvider";
import { rewardValue } from "../points/Ticket";
import { feeText } from "../store/shipping";

const paymentText = (o: Order) =>
  o.payment === "paid" ? "Đã thanh toán"
  : o.payment === "refunded" ? "Đã hoàn tiền"
  : o.status === "canceled" ? "Không thu tiền"
  : o.method === "cod" ? "Trả tiền khi nhận hàng"
  : "Chờ chuyển khoản";

/** Món đã đặt, phần được giảm, phí giao, tổng tiền và điểm được cộng. */
export const OrderItemsCard = ({ order }: { order: Order }) => (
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
        {!!order.referral_points && `, gồm ${number(order.referral_points)} điểm bạn bè giới thiệu`}
      </div>
    )}
  </div>
);
