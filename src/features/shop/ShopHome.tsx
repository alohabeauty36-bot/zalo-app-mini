import type { ReactNode } from "react";
import { useNavigate } from "zmp-ui";
import { Icon } from "../../components/Icon";
import { MenuRow } from "../../components/MenuRow";
import type { Banner, Coupon, Points, ProductCard, Store } from "../../services/api";
import { number } from "../../utils/format";
import { LatestNews } from "../news/LatestNews";
import { lineOf, SALE, saleEndsTogether } from "../product/catalog";
import { Countdown } from "../product/Countdown";
import { ProductTile } from "../product/ProductTile";
import { CouponShelf } from "../promotions/CouponShelf";
import { InvitedOffer } from "../promotions/InvitedOffer";
import type { FirstOrder } from "../store/firstOrder";
import { PolicyLinks } from "../store/PolicyLinks";
import { Banners } from "./Banners";
import { FirstOrderOffer } from "./FirstOrderOffer";
import { LineIcons } from "./LineIcons";
import { Shelf } from "./Shelf";

/** Ít món hơn số này thì chưa gọi là bán chạy, ẩn kệ. */
const BEST_FROM = 3;
/** Số món ở phần gợi ý, còn lại xem ở Danh mục. */
const SUGGEST = 20;

type Props = {
  items: ProductCard[];
  lines: string[];
  sale: ProductCard[];
  best?: ProductCard[];
  banners?: Banner[];
  offer: FirstOrder | null;
  /** Khách mở app từ link của bạn bè và chưa đặt đơn nào. */
  invited?: Store["referral"];
  coupons?: Coupon[] | null;
  /** Số lượt quay khách đang có. */
  spins: number;
  points?: Points | null;
  freeFrom?: number;
  /** Đã tải hết sản phẩm. */
  done: boolean;
  more: ReactNode;
  onLine: (line: string) => void;
};

/** Trang chủ khi chưa tìm gì: banner, danh mục, ưu đãi, mã giảm giá, điểm, món đang giảm, bán chạy, tin tức và gợi ý. */
export function ShopHome({ items, lines, sale, best, banners, offer, invited, coupons, spins, points, freeFrom, done, more, onLine }: Props) {
  const navigate = useNavigate();
  const ends = saleEndsTogether(sale);
  // Món đang giảm đã có kệ riêng nên xếp sau, món hết hàng xếp cuối.
  const rank = (p: ProductCard) => (p.in_stock ? (p.old_price ? 1 : 0) : 2);
  const suggest = [...items].sort((a, b) => rank(a) - rank(b));
  return (
    <>
      {banners ? <Banners items={banners} openLine={onLine} /> : <div className="banner-space" />}
      <LineIcons lines={lines.filter((name) => items.some((p) => lineOf(p) === name))} items={items} onLine={onLine} />
      {offer && <FirstOrderOffer offer={offer} />}
      {invited && <InvitedOffer offer={invited} />}
      {!!coupons?.length && <CouponShelf coupons={coupons} />}
      {spins > 0 && (
        <button type="button" className="points-strip" onClick={() => navigate("/vong-quay")}>
          <Icon name="gift" size={22} />
          <span>Bạn có {spins} lượt quay trúng mã giảm giá</span>
          <Icon name="right" size={18} />
        </button>
      )}
      <button type="button" className="points-strip" onClick={() => navigate("/diem")}>
        <Icon name="star" size={22} />
        <span>{points ? `Bạn có ${number(points.points)} điểm, xem quà đổi được` : "Mua hàng được tích điểm, đổi quà"}</span>
        <Icon name="right" size={18} />
      </button>
      {sale.length > 0 && <Shelf name={ends ? "Flash Sale" : "Đang giảm giá"} className="flash" aside={ends && <Countdown until={ends} />} items={sale} freeFrom={freeFrom} onOpen={() => onLine(SALE)} />}
      {best && best.length >= BEST_FROM && <Shelf name="Bán chạy" items={best} freeFrom={freeFrom} />}
      <LatestNews />
      <section className="shelf">
        <div className="shelf-head">
          <h2>Gợi ý cho bạn</h2>
        </div>
        <div className="grid">
          {suggest.slice(0, SUGGEST).map((p) => (
            <ProductTile key={p.id} product={p} freeFrom={freeFrom} />
          ))}
        </div>
      </section>
      {more}
      {done && (
        <div className="home-end">
          {items.length > SUGGEST && (
            <button type="button" className="btn second" onClick={() => onLine("")}>
              Xem tất cả {items.length} món
            </button>
          )}
          <div className="card list policies">
            <h2>Chính sách của cửa hàng</h2>
            <PolicyLinks />
            <MenuRow icon="doc" name="Thông tin đơn vị bán hàng" about={import.meta.env.VITE_DON_VI} onClick={() => navigate("/chinh-sach")} />
          </div>
        </div>
      )}
    </>
  );
}
