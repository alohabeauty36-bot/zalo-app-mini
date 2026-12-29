import { Bones } from "../../components/Loading";
import { LoadError } from "../../components/Notice";
import { Screen } from "../../components/Screen";
import { AgreeLine } from "../store/AgreeLine";
import { TotalSum } from "../store/TotalSum";
import { EarlierOrderSheet } from "./EarlierOrderSheet";
import { OrderSummaryCard } from "./OrderSummaryCard";
import { PaymentMethods } from "./PaymentMethods";
import { ReceiverForm } from "./ReceiverForm";
import { RewardPicker } from "./RewardPicker";
import { useCheckout } from "./useCheckout";

export function CheckoutPage() {
  const { cart, points, receiverForm, method, setMethod, setPicked, setRewardId, sending, order } = useCheckout();
  if (!order) {
    return (
      <Screen title="Đặt hàng" back>
        {cart.error ? <LoadError error={cart.error} onRetry={cart.reload} /> : <Bones />}
      </Screen>
    );
  }

  const { lines, store, reward, totals, submit, earlierOrder } = order;
  return (
    <Screen
      title="Đặt hàng"
      back
      footer={
        <>
          <TotalSum totals={totals} />
          <button type="button" className="btn" disabled={sending} onClick={submit}>
            {sending ? "Đang gửi đơn" : "Đặt hàng"}
          </button>
        </>
      }
    >
      <div className="stack">
        <ReceiverForm state={receiverForm} store={store} totals={totals} onPickZone={setPicked} />
        <PaymentMethods value={method} onChange={setMethod} />
        <RewardPicker points={points} goods={totals.goods} chosen={reward?.id} onChoose={setRewardId} />
        <OrderSummaryCard lines={lines} reward={reward} totals={totals} />
        <AgreeLine text="Bấm Đặt hàng là bạn đồng ý mua các món trên, để cửa hàng dùng tên, số điện thoại, địa chỉ cho việc giao đơn này, và đồng ý với" name="Chính sách của cửa hàng" to="/chinh-sach" />
      </div>
      {earlierOrder && <EarlierOrderSheet {...earlierOrder} />}
    </Screen>
  );
}
