import { useLocation, useNavigate, useParams } from "zmp-ui";
import { Bones } from "../../components/Loading";
import { LoadError } from "../../components/Notice";
import { Screen } from "../../components/Screen";
import { useStore } from "../store/useStore";
import { BankTransfer } from "./BankTransfer";
import { OrderActions } from "./OrderActions";
import { OrderHelp } from "./OrderHelp";
import { OrderItemsCard } from "./OrderItemsCard";
import { OrderProgress } from "./OrderProgress";
import { OrderReceiverCard } from "./OrderReceiverCard";
import { ShippingCard } from "./ShippingCard";
import { useOrder } from "./useOrder";

export function OrderPage() {
  const { code = "" } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const { order, error, loading, reload, askPay } = useOrder(code);
  const store = useStore();
  const placed = !!state?.placed;

  // Vừa đặt xong thì trang trước là giỏ đã trống, nên quay lại danh sách đơn.
  const back = placed ? () => navigate("/don-hang", { replace: true, state: { placed } }) : true;
  if (!order) {
    return (
      <Screen title={`Đơn ${code}`} back={back}>
        {error ? <LoadError error={error} onRetry={reload} /> : <Bones />}
      </Screen>
    );
  }
  return (
    <Screen title={`Đơn ${order.code}`} back={back} footer={<OrderActions order={order} loading={loading} onPay={askPay} onReload={reload} />}>
      <OrderProgress order={order} placed={placed} unpaid={!!askPay} />
      <div className="stack">
        {order.bank && <BankTransfer bank={order.bank} total={order.total} />}
        <ShippingCard order={order} />
        <OrderItemsCard order={order} />
        <OrderReceiverCard order={order} />
        <OrderHelp code={order.code} phone={store.data?.phone} />
      </div>
    </Screen>
  );
}
