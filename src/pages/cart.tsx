import { useNavigate, useSnackbar } from "zmp-ui";
import { loadPlace } from "../address";
import { getPoints, type Points } from "../api";
import { MAX_QUANTITY, useCart } from "../cart";
import { Icon } from "../icons";
import { useMember } from "../member";
import { collapse, Count } from "../motion";
import { Bones, feeText, firstOrder, LoadError, loadCart, loadStore, money, Notice, Photo, Price, productOf, Row, Screen, shippingFee, Stepper, useLoad, zoneOf, zonesByProvince } from "../ui";

export function CartPage() {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const { items, setQuantity } = useCart();
  // Lấy lại giá mỗi lần mở giỏ; đổi số lượng thì không cần tải lại.
  const { data, error, reload } = useLoad(() => Promise.all([loadCart(items), loadStore()]), [], "cart");
  const member = useMember();
  const points = useLoad<Points | null>(() => (member.followed ? getPoints() : Promise.resolve(null)), [member.followed], member.followed ? "points" : "");
  const shown = items.map((item) => ({ ...item, product: productOf(data?.[0], item.product_id) }));

  const store = data?.[1];
  if (!items.length || !store || shown.some((l) => l.product === undefined)) {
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
          <Bones />
        )}
      </Screen>
    );
  }

  const remove = async (button: Element, id: string, quantity: number) => {
    await collapse(button.closest<HTMLElement>(".line"));
    setQuantity(id, 0);
    openSnackbar({ type: "success", text: "Đã bỏ khỏi giỏ", action: { text: "Hoàn tác", close: true, onClick: () => setQuantity(id, quantity) } });
  };
  const blocked = shown.some((l) => !l.product?.in_stock);
  const goods = shown.reduce((sum, l) => sum + (l.product?.price ?? 0) * l.quantity, 0);
  const offer = firstOrder(store, member, points.data);
  const discount = offer && goods >= offer.min_goods ? offer.discount : 0;
  const paid = goods - discount;
  // Khách đã lưu địa chỉ thì tính phí theo tỉnh thành đó, chưa thì phí biết ở màn hình đặt hàng
  const zone = zonesByProvince(store) ? zoneOf(store, loadPlace().province) : undefined;
  const fee = shippingFee(store, paid, zone);
  const byZone = fee > 0 && !!store.shipping_zones?.length && zone === undefined;
  const missing = (store.free_ship_from ?? 0) - paid;
  return (
    <Screen
      title="Giỏ hàng"
      tabs
      footer={
        <>
          <span className="sum">
            <small>{byZone ? "Chưa gồm phí giao" : "Tổng cộng"}</small>
            <b>
              <Count value={paid + (byZone ? 0 : fee)} format={money} />
            </b>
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
                  <button type="button" className="icon-btn" aria-label={`Bỏ ${product?.name ?? "sản phẩm này"}`} onClick={(e) => remove(e.currentTarget, product_id, quantity)}>
                    <Icon name="bin" size={22} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="card">
          <Row label="Tạm tính">{money(goods)}</Row>
          {offer &&
            (discount ? (
              <Row className="gift" label="Ưu đãi đơn đầu tiên">
                -{money(discount)}
              </Row>
            ) : (
              <p className="hint">
                Mua thêm {money(offer.min_goods - goods)} để được giảm {money(offer.discount)} cho đơn đầu tiên.
              </p>
            ))}
          <Row label="Phí giao hàng">{byZone ? "Tùy nơi nhận" : feeText(fee)}</Row>
          {missing > 0 && (
            <div className="free-ship">
              <p className="hint">Mua thêm {money(missing)} để được miễn phí giao hàng.</p>
              <i>
                <i style={{ transform: `scaleX(${paid / store.free_ship_from!})` }} />
              </i>
            </div>
          )}
        </div>
      </div>
    </Screen>
  );
}
