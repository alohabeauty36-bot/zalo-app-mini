import { useNavigate } from "zmp-ui";
import { MAX_QUANTITY, useCart } from "../cart";
import { Icon } from "../icons";
import { feeText, Loading, LoadError, loadCart, loadStore, money, Notice, Photo, Price, Row, Screen, shippingFee, Stepper, useLoad } from "../ui";

export function CartPage() {
  const navigate = useNavigate();
  const { items, setQuantity } = useCart();
  // Lấy lại giá mỗi lần mở giỏ; đổi số lượng thì không cần tải lại.
  const { data, error, reload } = useLoad(() => Promise.all([loadCart(items), loadStore()]));

  if (!items.length || !data) {
    return (
      <Screen title="Giỏ hàng" tabs>
        {!items.length ? (
          <Notice
            title="Giỏ chưa có gì"
            text="Bạn dạo qua các kệ, bấm dấu cộng để bỏ món vào giỏ."
            action="Xem sản phẩm"
            onAction={() => navigate("/", { replace: true, animate: false })}
          />
        ) : error ? (
          <LoadError error={error} onRetry={reload} />
        ) : (
          <Loading />
        )}
      </Screen>
    );
  }

  const [lines, store] = data;
  const shown = items.map((item) => ({ ...item, product: lines.find((l) => l.product_id === item.product_id)?.product ?? null }));
  const blocked = shown.some((l) => !l.product?.in_stock);
  const goods = shown.reduce((sum, l) => sum + (l.product?.price ?? 0) * l.quantity, 0);
  const fee = shippingFee(store, goods);
  // Phí chưa biết khi còn phải chọn khu vực ở màn hình đặt hàng
  const byZone = fee > 0 && !!store.shipping_zones?.length;
  const missing = (store.free_ship_from ?? 0) - goods;
  return (
    <Screen
      title="Giỏ hàng"
      tabs
      footer={
        <>
          <span className="sum">
            <small>{byZone ? "Chưa gồm phí giao" : "Tổng cộng"}</small>
            <b>{money(goods + (byZone ? 0 : fee))}</b>
          </span>
          <button type="button" className="btn" disabled={blocked} onClick={() => navigate("/dat-hang")}>
            Đặt hàng
          </button>
        </>
      }
    >
      <div className="stack">
        <div className="card list">
          {shown.map(({ product_id, quantity, product }) => (
            <div key={product_id} className={`line${product?.in_stock ? "" : " out"}`}>
              <Photo src={product?.image ?? ""} />
              <div className="line-body">
                <span>{product?.name ?? "Sản phẩm không còn bán"}</span>
                {product && <Price of={product} />}
                {!product?.in_stock && <span className="error">{product ? "Vừa hết hàng. " : ""}Bỏ món này để đặt các món còn lại.</span>}
                <div className="line-tools">
                  {product?.in_stock && <Stepper value={quantity} max={MAX_QUANTITY} onChange={(n) => setQuantity(product_id, n)} />}
                  <button type="button" className="icon-btn" aria-label={`Bỏ ${product?.name ?? "sản phẩm này"}`} onClick={() => setQuantity(product_id, 0)}>
                    <Icon name="bin" size={22} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="card">
          <Row label="Tạm tính">{money(goods)}</Row>
          <Row label="Phí giao hàng">{byZone ? "Tùy khu vực" : feeText(fee)}</Row>
          {missing > 0 && <p className="hint">Mua thêm {money(missing)} để được miễn phí giao hàng.</p>}
        </div>
      </div>
    </Screen>
  );
}
