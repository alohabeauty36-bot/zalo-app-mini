import { Bones } from "../../components/Loading";
import { LoadError } from "../../components/Notice";
import { Screen } from "../../components/Screen";
import { CouponPicker } from "../promotions/CouponPicker";
import { AgreeLine } from "../store/AgreeLine";
import { TotalSum } from "../store/TotalSum";
import { EarlierOrderSheet } from "./EarlierOrderSheet";
import { OrderSummaryCard } from "./OrderSummaryCard";
import { OffersCheck } from "./OffersCheck";
import { PaymentMethods } from "./PaymentMethods";
import { ReceiverForm } from "./ReceiverForm";
import { RewardPicker } from "./RewardPicker";
import { useCheckout } from "./useCheckout";

export function CheckoutPage() {
  const { cart, points, receiverForm, method, setMethod, setPicked, sending, order } = useCheckout();
  if (!order) {
    return (
      <Screen title="Đặt hàng" back>
        {cart.error ? <LoadError error={cart.error} onRetry={cart.reload} /> : <Bones />}
      </Screen>
    );
  }

  const { lines, store, reward, coupon, totals, picker, chooseReward, offers, submit, earlierOrder } = order;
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
        {picker && <CouponPicker {...picker} />}
        <RewardPicker points={points} goods={totals.goods} chosen={reward?.id} onChoose={chooseReward} />
        <OrderSummaryCard lines={lines} reward={reward} coupon={coupon} totals={totals} />
        {offers && <OffersCheck {...offers} />}
        <AgreeLine text="Bấm Đặt hàng là bạn đồng ý mua các món trên, để cửa hàng dùng tên, số điện thoại, địa chỉ cho việc giao đơn này, và đồng ý với" name="Chính sách của cửa hàng" to="/chinh-sach" />
      </div>
      {earlierOrder && <EarlierOrderSheet {...earlierOrder} />}
    </Screen>
  );
}
