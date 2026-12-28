import { useRef, type ReactNode } from "react";
import { useNavigate } from "zmp-ui";
import { Chips } from "../../components/Chips";
import { Loading } from "../../components/Loading";
import { LoadError, Notice, PartError } from "../../components/Notice";
import { Screen } from "../../components/Screen";
import { isClosed, messageOf } from "../../utils/errors";
import { useMember } from "../member/MemberProvider";
import { lineNames, lineOf, onSale, plain, SALE } from "../product/catalog";
import { firstOrder } from "../store/firstOrder";
import { SearchResults } from "./SearchResults";
import { ShopHead } from "./ShopHead";
import { ShopHome } from "./ShopHome";
import { ShopSkeleton } from "./ShopSkeleton";
import { useShop } from "./useShop";
import { useShopView } from "./useShopView";

export function ShopPage() {
  const navigate = useNavigate();
  const { followed, known } = useMember();
  const { store, catalog, banners, points, best } = useShop();
  const { categories, items, page, done, error, reload } = catalog;
  const { line, word, compact, find } = useShopView();
  const firstLine = useRef(line);

  const closed = [error, store.error].find(isClosed);
  const search = plain(word);
  const lines = lineNames({ categories, items });
  const sale = onSale(items);
  const chips = [{ id: "", name: "Tất cả" }, ...(sale.length || line === SALE ? [{ id: SALE, name: "Đang giảm giá" }] : []), ...lines.map((name) => ({ id: name, name }))];
  const openLine = (name: string) => find({ line: name });

  const screen = (body: ReactNode) => (
    <Screen
      title="Cửa hàng"
      tabs
      green
      compact={compact}
      head={
        <>
          <ShopHead store={store.data} waiting={!store.data && store.loading} word={word} onSearch={(typed) => find({ word: typed })} />
          {items.length > 0 && !closed && <Chips items={chips} value={line} onPick={openLine} />}
        </>
      }
    >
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
  if (!page) return screen(error ? <LoadError error={error} onRetry={reload} /> : <ShopSkeleton />);
  if (done && !items.length) return screen(<Notice title="Kệ đang trống" text="Cửa hàng chưa bày sản phẩm nào. Bạn quay lại sau nhé." />);

  const found = (line === SALE ? sale : items).filter((p) => (!line || line === SALE || lineOf(p) === line) && plain(p.name).includes(search));
  const more = error ? <PartError error={error} onRetry={reload} /> : !done && <Loading />;

  return screen(
    <div key={line} className={line !== firstLine.current ? "arrive" : ""}>
      {line || search ? (
        <SearchResults found={found} done={done} more={more} onShowAll={() => find({ line: "", word: "" })} />
      ) : (
        <ShopHome
          items={items}
          lines={lines}
          sale={sale}
          best={best}
          banners={banners}
          offer={firstOrder(store.data, { followed, known }, points)}
          points={points}
          done={done}
          more={more}
          onLine={openLine}
        />
      )}
    </div>,
  );
}
