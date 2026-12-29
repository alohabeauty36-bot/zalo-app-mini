import { useNavigate } from "zmp-ui";
import { Loading } from "../../components/Loading";
import { PartError } from "../../components/Notice";
import { Screen } from "../../components/Screen";
import { useMember } from "../member/MemberProvider";
import { lineNames, onSale, plain } from "../product/catalog";
import { inviter } from "../promotions/referral";
import { firstOrder } from "../store/firstOrder";
import { CatalogGate } from "./CatalogGate";
import { SearchResults } from "./SearchResults";
import { ShopHead } from "./ShopHead";
import { ShopHome } from "./ShopHome";
import { useShop } from "./useShop";
import { openLine, useShopView } from "./useShopView";

export function ShopPage() {
  const navigate = useNavigate();
  const { followed, known } = useMember();
  const { store, catalog, banners, points, best, coupons, spins } = useShop();
  const { items, done, error, reload } = catalog;
  const { word, compact, find } = useShopView("home");
  const search = plain(word);
  const freeFrom = store.data?.free_ship_from;
  const more = error ? <PartError error={error} onRetry={reload} /> : !done && <Loading />;
  const showLine = (line: string) => {
    openLine(line);
    navigate("/danh-muc", { replace: true, animate: false });
  };

  return (
    <Screen
      title="Trang chủ"
      tabs
      compact={compact}
      head={<ShopHead store={store.data} waiting={!store.data && store.loading} word={word} onSearch={(typed) => find({ word: typed })} />}
    >
      <CatalogGate catalog={catalog} storeError={store.error}>
        {() =>
          search ? (
            <SearchResults found={items.filter((p) => plain(p.name).includes(search))} done={done} more={more} freeFrom={freeFrom} onShowAll={() => find({ word: "" })} />
          ) : (
            <ShopHome
              items={items}
              lines={lineNames(catalog)}
              sale={onSale(items)}
              best={best}
              banners={banners}
              offer={firstOrder(store.data, { followed, known }, points)}
              invited={!known && inviter() ? store.data?.referral : null}
              coupons={coupons}
              spins={spins}
              points={points}
              freeFrom={freeFrom}
              done={done}
              more={more}
              onLine={showLine}
            />
          )
        }
      </CatalogGate>
    </Screen>
  );
}
