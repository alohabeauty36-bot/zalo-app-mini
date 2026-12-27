import { useNavigate } from "zmp-ui";
import { Heart, useFavorites } from "../favorites";
import { useAddToCart } from "../tile";
import { Loading, LoadError, loadCart, money, Notice, Photo, Screen, useLoad } from "../ui";

export function FavoritesPage() {
  const navigate = useNavigate();
  const addToCart = useAddToCart();
  const { ids } = useFavorites();
  // Hỏi giá và tình trạng còn hàng mỗi lần mở; bỏ tim thì không cần tải lại.
  const { data, error, reload } = useLoad(() => loadCart(ids.map((product_id) => ({ product_id, quantity: 1 }))));
  if (!ids.length || !data) {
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
          <Loading />
        )}
      </Screen>
    );
  }
  return (
    <Screen title="Yêu thích" back>
      <div className="stack">
        <div className="card list">
          {data
            .filter((l) => ids.includes(l.product_id))
            .map(({ product_id: id, product: p }) => (
              <div key={id} className={`line${p?.in_stock ? "" : " out"}`}>
                <button type="button" disabled={!p} aria-label={p?.name} onClick={() => navigate(`/san-pham/${encodeURIComponent(id)}`)}>
                  <Photo src={p?.image ?? ""} />
                </button>
                <div className="line-body">
                  <div className="line-top">
                    <span>{p?.name ?? "Sản phẩm không còn bán"}</span>
                    <Heart id={id} name={p?.name ?? "sản phẩm này"} />
                  </div>
                  <div className="line-tools">
                    {p && <b className="price">{money(p.price)}</b>}
                    {p?.in_stock ? (
                      <button type="button" className="btn second small" onClick={() => addToCart(id)}>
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
