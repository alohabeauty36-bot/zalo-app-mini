import { useNavigate } from "zmp-ui";
import { Heart, useFavorites } from "../favorites";
import { useAddToCart } from "../tile";
import { Bones, LoadError, loadCart, Notice, Photo, Price, productOf, Screen, useLoad } from "../ui";

export function FavoritesPage() {
  const navigate = useNavigate();
  const addToCart = useAddToCart();
  const { ids } = useFavorites();
  // Hỏi giá và tình trạng còn hàng mỗi lần mở; bỏ tim thì không cần tải lại.
  const { data, error, reload } = useLoad(() => loadCart(ids.map((product_id) => ({ product_id, quantity: 1 }))), [], "favorites");
  const shown = ids.map((id) => ({ id, p: productOf(data, id) }));
  if (!ids.length || (!data && error) || shown.some((l) => l.p === undefined)) {
    return (
      <Screen title="Yêu thích" back>
        {!ids.length ? (
          <Notice
            title="Chưa có món yêu thích"
            text="Bấm hình trái tim trên sản phẩm để lưu lại, lần sau tìm cho nhanh."
            action="Xem sản phẩm"
            onAction={() => navigate("/", { replace: true })}
          />
        ) : error ? (
          <LoadError error={error} onRetry={reload} />
        ) : (
          <Bones />
        )}
      </Screen>
    );
  }
  return (
    <Screen title="Yêu thích" back>
      <div className="stack">
        <div className="card list">
          {shown.map(({ id, p }) => (
            <div key={id} className={`line${p?.in_stock ? "" : " out"}`}>
              <button type="button" disabled={!p} aria-label={p?.name} onClick={() => navigate(`/san-pham/${encodeURIComponent(id)}`)}>
                <Photo src={p?.image ?? ""} id={id} />
              </button>
              <div className="line-body">
                <div className="line-top">
                  <span>{p?.name ?? "Sản phẩm không còn bán"}</span>
                  <Heart id={id} name={p?.name ?? "sản phẩm này"} />
                </div>
                <div className="line-tools">
                  {p && <Price of={p} />}
                  {p?.in_stock ? (
                    <button type="button" className="btn second small" onClick={(e) => addToCart(id, e.currentTarget)}>
                      Thêm vào giỏ
                    </button>
                  ) : (
                    <span className="error">{p ? "Tạm hết hàng" : "Bấm trái tim để bỏ khỏi danh sách."}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Screen>
  );
}
