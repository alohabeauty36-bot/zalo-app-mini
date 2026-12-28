import { useNavigate } from "zmp-ui";
import { Bones } from "../../components/Loading";
import { LoadError, Notice } from "../../components/Notice";
import { Screen } from "../../components/Screen";
import { FavoriteRow } from "./FavoriteRow";
import { useFavoriteProducts } from "./useFavoriteProducts";

export function FavoritesPage() {
  const navigate = useNavigate();
  const { empty, ready, shown, error, reload } = useFavoriteProducts();
  if (!ready) {
    return (
      <Screen title="Yêu thích" back>
        {empty ? (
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
            <FavoriteRow key={id} id={id} product={p} />
          ))}
        </div>
      </div>
    </Screen>
  );
}
