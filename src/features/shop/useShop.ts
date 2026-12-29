import { useLoad } from "../../hooks/useLoad";
import { getBanners, getBestSellers, type Banner, type ProductCard } from "../../services/api";
import { useCatalog } from "../product/catalog";
import { usePoints } from "../points/usePoints";
import { useCoupons } from "../promotions/useCoupons";
import { useSpins } from "../promotions/useSpins";
import { useStore } from "../store/useStore";

/** Mọi thứ trang chủ cần tải. Banner và bán chạy lỗi hoặc máy chủ chưa có thì coi như trống, phần còn lại vẫn chạy. */
export function useShop() {
  const store = useStore();
  const catalog = useCatalog();
  const banners = useLoad<Banner[]>(() => getBanners().then((r) => r.items, () => []), [], "banners");
  const points = usePoints();
  const best = useLoad<ProductCard[]>(() => getBestSellers().then((r) => r.items, () => []), [], "best");
  const coupons = useCoupons();
  const spins = useSpins();
  return { store, catalog, banners: banners.data, points: points.data, best: best.data, coupons: coupons.data, spins: spins.data?.length ?? 0 };
}
