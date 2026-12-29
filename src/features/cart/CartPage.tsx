import { useNavigate } from "zmp-ui";
import { Bones } from "../../components/Loading";
import { LoadError, Notice } from "../../components/Notice";
import { Screen } from "../../components/Screen";
import { TotalSum } from "../store/TotalSum";
import { CartItemRow } from "./CartItemRow";
import { cartKey } from "./CartProvider";
import { CartSuggestions } from "./CartSuggestions";
import { FreeShipBar } from "./FreeShipBar";
import { CartSummary } from "./CartSummary";
import { useCartPage } from "./useCartPage";

export function CartPage() {
  const navigate = useNavigate();
  const { empty, lines, choose, priced, missing, error, reload } = useCartPage();
  if (empty || !priced) {
    return (
      <Screen title="Giỏ hàng" tabs>
        {empty ? (
          <Notice
            title="Giỏ chưa có gì"
            text="Bạn xem hàng rồi bấm dấu cộng để bỏ món vào giỏ."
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

  const picked = lines.filter((l) => l.on);
  const blocked = !picked.length || picked.some((l) => !l.product?.in_stock);
  const all = picked.length === lines.length;
  return (
    <Screen
      title={`Giỏ hàng (${lines.reduce((sum, l) => sum + l.item.quantity, 0)})`}
      tabs
      footer={
        <>
          <label className="tick-all">
            <input type="checkbox" checked={all} onChange={() => choose(lines.map((l) => l.item), !all)} />
            Tất cả
          </label>
          {picked.length ? <TotalSum totals={priced.totals} /> : <span className="sum hint">Chọn món để đặt</span>}
          <button type="button" className="btn" disabled={blocked} onClick={() => navigate("/dat-hang")}>
            Đặt hàng
          </button>
        </>
      }
    >
      <div className="stack">
        <FreeShipBar store={priced.store} goods={picked.length ? priced.totals.paid : 0} />
        {lines.map(({ item, product, on }) => (
          <CartItemRow key={cartKey(item)} item={item} product={product} on={on} onChoose={(yes) => choose([item], yes)} />
        ))}
        {picked.length > 0 && <CartSummary {...priced} />}
      </div>
      {picked.length > 0 && missing > 0 && <CartSuggestions missing={missing} freeFrom={priced.store.free_ship_from} />}
    </Screen>
  );
}
