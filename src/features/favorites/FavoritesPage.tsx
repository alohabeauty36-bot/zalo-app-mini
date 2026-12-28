import { useNavigate } from "zmp-ui";
import { Bones } from "../../components/Loading";
import { LoadError, Notice } from "../../components/Notice";
import { Photo } from "../../components/Photo";
import { Screen } from "../../components/Screen";
import { useLoad } from "../../hooks/useLoad";
import { cardOf } from "../product/catalog";
import { loadProduct } from "../product/loadProduct";
import { Price } from "../product/Price";
import { useAddToCart } from "../product/useAddToCart";
import { Heart, useFavorites } from "./FavoritesProvider";

export function FavoritesPage() {
  const navigate = useNavigate();
  const addToCart = useAddToCart();
  const { ids } = useFavorites();
  // Hỏi giá và tình trạng còn hàng mỗi lần mở; bỏ tim thì không cần tải lại.
  const { data, error, reload } = useLoad(async () => new Map(await Promise.all(ids.map(async (id) => [id, await loadProduct(id)] as const))), [], "favorites");
  const shown = ids.map((id) => ({ id, p: data?.has(id) ? data.get(id) : cardOf(id) }));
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
                    <button type="button" className="btn second small" onClick={(e) => (p.variants?.length ? navigate(`/san-pham/${encodeURIComponent(id)}`) : addToCart(id, e.currentTarget))}>
                      {p.variants?.length ? "Chọn loại" : "Thêm vào giỏ"}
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
