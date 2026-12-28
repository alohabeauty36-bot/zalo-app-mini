import { useLoad } from "../../hooks/useLoad";
import { cardOf } from "../product/catalog";
import { loadProduct } from "../product/loadProduct";
import { useFavorites } from "./FavoritesProvider";

/** Sản phẩm yêu thích kèm giá mới. p là undefined khi chưa tải được, null khi cửa hàng không còn bán. */
export function useFavoriteProducts() {
  const { ids } = useFavorites();
  // Hỏi giá và tình trạng còn hàng mỗi lần mở; bỏ tim thì không cần tải lại.
  const { data, error, reload } = useLoad(async () => new Map(await Promise.all(ids.map(async (id) => [id, await loadProduct(id)] as const))), [], "favorites");
  const shown = ids.map((id) => ({ id, p: data?.has(id) ? data.get(id) : cardOf(id) }));
  const ready = ids.length > 0 && (!!data || !error) && shown.every((l) => l.p !== undefined);
  return { empty: !ids.length, ready, shown, error, reload };
}
