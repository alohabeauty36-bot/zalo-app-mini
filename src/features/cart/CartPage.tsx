import { useNavigate } from "zmp-ui";
import { Bones } from "../../components/Loading";
import { LoadError, Notice } from "../../components/Notice";
import { Screen } from "../../components/Screen";
import { TotalSum } from "../store/TotalSum";
import { CartItemRow } from "./CartItemRow";
import { cartKey } from "./CartProvider";
import { CartSummary } from "./CartSummary";
import { useCartPage } from "./useCartPage";

export function CartPage() {
  const navigate = useNavigate();
  const { empty, lines, priced, error, reload } = useCartPage();
  if (empty || !priced) {
    return (
      <Screen title="Giỏ hàng" tabs>
        {empty ? (
          <Notice
            title="Giỏ chưa có gì"
            text="Bạn dạo qua các kệ, bấm dấu cộng để bỏ món vào giỏ."
            action="Xem sản phẩm"
            onAction={() => navigate("/", { replace: true, animate: false })}
          />
        ) : error ? (
          <LoadError error={error} onRetry={reload} />
        ) : (
          <Bones />
        )}
      </Screen>
    );
  }

  const blocked = lines.some((l) => !l.product?.in_stock);
  return (
    <Screen
      title="Giỏ hàng"
      tabs
      footer={
        <>
          <TotalSum totals={priced.totals} />
          <button type="button" className="btn" disabled={blocked} onClick={() => navigate("/dat-hang")}>
            Đặt hàng
          </button>
        </>
      }
    >
      <div className="stack">
        <div className="card list">
          {lines.map(({ item, product }) => (
            <CartItemRow key={cartKey(item)} item={item} product={product} />
          ))}
        </div>
        <CartSummary {...priced} />
      </div>
    </Screen>
  );
}
