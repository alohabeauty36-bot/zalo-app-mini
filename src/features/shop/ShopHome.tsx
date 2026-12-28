import type { ReactNode } from "react";
import { useNavigate } from "zmp-ui";
import { Icon } from "../../components/Icon";
import type { Banner, Points, ProductCard } from "../../services/api";
import { number } from "../../utils/format";
import { lineOf, SALE } from "../product/catalog";
import type { FirstOrder } from "../store/firstOrder";
import { Banners } from "./Banners";
import { FirstOrderOffer } from "./FirstOrderOffer";
import { Shelf } from "./Shelf";

/** Ít món hơn số này thì chưa gọi là bán chạy, ẩn kệ. */
const BEST_FROM = 3;

type Props = {
  items: ProductCard[];
  lines: string[];
  sale: ProductCard[];
  best?: ProductCard[];
  banners?: Banner[];
  offer: FirstOrder | null;
  points?: Points | null;
  /** Đã tải hết sản phẩm. */
  done: boolean;
  more: ReactNode;
  onLine: (line: string) => void;
};

/** Trang chủ khi chưa chọn kệ và chưa tìm gì: banner, ưu đãi, điểm và từng kệ. */
export function ShopHome({ items, lines, sale, best, banners, offer, points, done, more, onLine }: Props) {
  const navigate = useNavigate();
  return (
    <>
      {banners ? <Banners items={banners} openLine={onLine} /> : <div className="banner-space" />}
      {offer && <FirstOrderOffer offer={offer} />}
      <button type="button" className="points-strip" onClick={() => navigate("/diem")}>
        <Icon name="star" size={22} />
        <span>{points ? `Bạn có ${number(points.points)} điểm, xem quà đổi được` : "Mua hàng được tích điểm, đổi quà"}</span>
        <Icon name="right" size={18} />
      </button>
      {sale.length > 0 && <Shelf name="Đang giảm giá" className="line-giam" items={sale} done={done} onOpen={() => onLine(SALE)} />}
      {best && best.length >= BEST_FROM && <Shelf name="Bán chạy" className="line-tra" items={best} />}
      {lines.filter((name) => items.some((p) => lineOf(p) === name)).map((name) => (
        <Shelf key={name} name={name} items={items.filter((p) => lineOf(p) === name)} done={done} onOpen={() => onLine(name)} />
      ))}
      {more}
      {done && (
        <button type="button" className="link" onClick={() => navigate("/chinh-sach")}>
          Chính sách và thông tin cửa hàng
        </button>
      )}
    </>
  );
}
