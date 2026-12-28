import { useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "zmp-ui";
import { Chips } from "../../components/Chips";
import { Icon } from "../../components/Icon";
import { Loading } from "../../components/Loading";
import { LoadError, Notice, PartError } from "../../components/Notice";
import { Screen } from "../../components/Screen";
import { useLoad } from "../../hooks/useLoad";
import ownLogo from "../../logo.png";
import { getBanners, getBestSellers, getPoints, type Banner, type Points, type ProductCard, type Store } from "../../services/api";
import { isClosed, messageOf } from "../../utils/errors";
import { money, number } from "../../utils/format";
import { useMember } from "../member/MemberProvider";
import { lineClass, lineNames, lineOf, onSale, plain, SALE, useCatalog } from "../product/catalog";
import { ProductTile } from "../product/ProductTile";
import { firstOrder } from "../store/firstOrder";
import { loadStore } from "../store/loadStore";
import { Banners } from "./Banners";

// Giữ ngoài màn hình để xem một món rồi quay lại vẫn đúng chỗ đang xem.
let view = { line: "", word: "", scroll: 0 };

// Chỗ đang xem của từng kệ, để quay lại đúng món vừa mở.
const shelfScroll = new Map<string, number>();

/** Cuộn qua tên cửa hàng thì đầu trang thu lại, chỉ còn ô tìm và menu. */
const COMPACT_AT = 36;

/** Đặt sẵn kệ sẽ hiện khi mở trang chủ. */
export const openLine = (line: string) => {
  view = { line, word: "", scroll: 0 };
};

const shippingText = ({ shipping_fee, shipping_zones = [], free_ship_from }: Store) => {
  const fees = [shipping_fee, ...shipping_zones.map((z) => z.fee)];
  const low = Math.min(...fees);
  const high = Math.max(...fees);
  if (!high) return ", không tính phí giao";
  if (free_ship_from) return `, miễn phí giao từ ${money(free_ship_from)}`;
  return low === high ? `, phí ${money(low)} mọi đơn` : `, phí từ ${money(low)}`;
};

export function ShopPage() {
  const navigate = useNavigate();
  const { followed, known } = useMember();
  const store = useLoad(loadStore, [], "store");
  const { categories, items, page, done, error, reload } = useCatalog();
  // Lỗi hoặc máy chủ chưa có API banner thì trang chủ không có banner, phần còn lại vẫn chạy.
  const banners = useLoad<Banner[]>(() => getBanners().then((r) => r.items, () => []), [], "banners");
  const points = useLoad<Points | null>(() => (followed ? getPoints() : Promise.resolve(null)), [followed], followed ? "points" : "");
  const best = useLoad<ProductCard[]>(() => getBestSellers().then((r) => r.items, () => []), [], "best");
  const [{ line, word }, setView] = useState(view);
  const [compact, setCompact] = useState(view.scroll > COMPACT_AT);
  const firstLine = useRef(line);

  const closed = [error, store.error].find(isClosed);

  const find = (change: Partial<typeof view>) => {
    view = { ...view, scroll: 0, ...change };
    setView(view);
    document.querySelector(".screen")!.scrollTop = view.scroll;
  };

  useLayoutEffect(() => {
    const screen = document.querySelector(".screen")!;
    screen.scrollTop = view.scroll;
    const remember = () => {
      view.scroll = screen.scrollTop;
      setCompact(view.scroll > COMPACT_AT);
    };
    screen.addEventListener("scroll", remember, { passive: true });
    return () => screen.removeEventListener("scroll", remember);
  }, []);

  const search = plain(word);
  const lines = lineNames({ categories, items });
  const sale = onSale(items);
  const offer = firstOrder(store.data, { followed, known }, points.data);
  const head = (
    <>
      <div className="shop-head">
        <div className="shop-name">
          <Logo src={store.data?.logo} waiting={!store.data && store.loading} />
          <div>
            <h1>{store.data?.name || "Cửa hàng"}</h1>
            <p>Giao tận nơi{store.data && shippingText(store.data)}</p>
          </div>
        </div>
        <label className="search">
          <Icon name="search" size={20} />
          <input
            type="search"
            enterKeyHint="search"
            aria-label="Tìm sản phẩm"
            placeholder="Tìm sản phẩm"
            value={word}
            onChange={(e) => find({ word: e.target.value })}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          />
        </label>
      </div>
      {items.length > 0 && !closed && <Chips items={[{ id: "", name: "Tất cả" }, ...(sale.length || line === SALE ? [{ id: SALE, name: "Đang giảm giá" }] : []), ...lines.map((name) => ({ id: name, name }))]} value={line} onPick={(name) => find({ line: name })} />}
    </>
  );
  const screen = (body: React.ReactNode) => (
    <Screen title="Cửa hàng" tabs green compact={compact} head={head}>
      {body}
    </Screen>
  );

  if (closed) {
    return screen(
      <Notice
        title="Cửa hàng tạm nghỉ"
        text={`${messageOf(closed)} Đơn đã đặt vẫn xem được.`}
        action="Xem đơn hàng"
        onAction={() => navigate("/don-hang", { replace: true, animate: false })}
      />,
    );
  }
  if (!page) return screen(error ? <LoadError error={error} onRetry={reload} /> : <Skeleton />);
  if (done && !items.length) return screen(<Notice title="Kệ đang trống" text="Cửa hàng chưa bày sản phẩm nào. Bạn quay lại sau nhé." />);

  const found = (line === SALE ? sale : items).filter((p) => (!line || line === SALE || lineOf(p) === line) && plain(p.name).includes(search));
  const more = error ? <PartError error={error} onRetry={reload} /> : !done && <Loading />;

  return screen(
    <>
      {line || search ? (
        <div key={line} className={line !== firstLine.current ? "arrive" : ""}>
          <div className="grid">
            {found.map((p) => (
              <ProductTile key={p.id} product={p} />
            ))}
          </div>
          {more}
          {done && !found.length && (
            <div className="part-error">
              <h2>Không tìm thấy món nào</h2>
              <p>Thử từ ngắn hơn, ví dụ "trà" hoặc "phin".</p>
              <button type="button" className="btn second" onClick={() => find({ line: "", word: "" })}>
                Xem tất cả
              </button>
            </div>
          )}
        </div>
      ) : (
        <div key="" className={firstLine.current ? "arrive" : ""}>
          {banners.data ? <Banners items={banners.data} openLine={(name) => find({ line: name })} /> : <div className="banner-space" />}
          {offer && (
            <div className="offer">
              <Icon name="gift" size={26} />
              <span>
                <b>Giảm {money(offer.discount)} cho đơn đầu tiên</b>
                <small>Tự trừ khi tiền hàng từ {money(offer.min_goods)}</small>
              </span>
            </div>
          )}
          <button type="button" className="points-strip" onClick={() => navigate("/diem")}>
            <Icon name="star" size={22} />
            <span>{points.data ? `Bạn có ${number(points.data.points)} điểm, xem quà đổi được` : "Mua hàng được tích điểm, đổi quà"}</span>
            <Icon name="right" size={18} />
          </button>
          {sale.length > 0 && <Shelf name="Đang giảm giá" className="line-giam" items={sale} done={done} onOpen={() => find({ line: SALE })} />}
          {best.data && best.data.length >= BEST_FROM && <Shelf name="Bán chạy" className="line-tra" items={best.data} />}
          {lines.filter((name) => items.some((p) => lineOf(p) === name)).map((name) => (
            <Shelf key={name} name={name} items={items.filter((p) => lineOf(p) === name)} done={done} onOpen={() => find({ line: name })} />
          ))}
          {more}
          {done && (
            <button type="button" className="link" onClick={() => navigate("/chinh-sach")}>
              Chính sách và thông tin cửa hàng
            </button>
          )}
        </div>
      )}
    </>,
  );
}

/** Logo đặt ở trang quản trị. Chưa đặt hoặc không tải được thì dùng logo đi kèm; đang hỏi máy chủ thì để trống cho khỏi nháy. */
function Logo({ src, waiting }: { src?: string; waiting: boolean }) {
  const [broken, setBroken] = useState("");
  return <span className="logo">{!waiting && <img src={src && broken !== src ? src : ownLogo} alt="" onError={() => src && setBroken(src)} />}</span>;
}

const ON_SHELF = 10;
/** Ít món hơn số này thì chưa gọi là bán chạy, ẩn kệ. */
const BEST_FROM = 3;

/** onOpen trống là kệ đã hiện đủ món, không có nút xem tất cả. */
function Shelf({ name, items, done, onOpen, className = lineClass(name) }: { name: string; items: ProductCard[]; done?: boolean; onOpen?: () => void; className?: string }) {
  const row = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    row.current!.scrollLeft = shelfScroll.get(name) ?? 0;
  }, [name]);
  return (
    <section className={`shelf ${className}`}>
      <div className="shelf-head">
        <h2>{name}</h2>
        {onOpen && (
          <button type="button" onClick={onOpen}>
            {done ? `Xem ${items.length} món` : "Xem tất cả"} <Icon name="right" size={16} />
          </button>
        )}
      </div>
      <div className="shelf-row" ref={row} onScroll={(e) => shelfScroll.set(name, e.currentTarget.scrollLeft)}>
        {items.slice(0, ON_SHELF).map((p) => (
          <ProductTile key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}

const Skeleton = () => (
  <div className="skeleton" role="status" aria-label="Đang tải sản phẩm">
    <i className="bone-banner" />
    {[1, 2].map((n) => (
      <div key={n}>
        <i className="bone-title" />
        <div className="bone-row">
          <i />
          <i />
          <i />
        </div>
      </div>
    ))}
  </div>
);
