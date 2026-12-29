import { useRef } from "react";
import { Chips } from "../../components/Chips";
import { Loading } from "../../components/Loading";
import { PartError } from "../../components/Notice";
import { Screen } from "../../components/Screen";
import { lineNames, lineOf, onSale, SALE, useCatalog } from "../product/catalog";
import { useStore } from "../store/useStore";
import { CatalogGate } from "./CatalogGate";
import { SearchResults } from "./SearchResults";
import { useShopView } from "./useShopView";

/** Mọi món, lọc theo danh mục. */
export function CategoryPage() {
  const store = useStore();
  const catalog = useCatalog();
  const { items, done, error, reload } = catalog;
  const { line, find } = useShopView("category");
  const firstLine = useRef(line);
  const sale = onSale(items);
  const chips = [{ id: "", name: "Tất cả" }, ...(sale.length || line === SALE ? [{ id: SALE, name: "Đang giảm giá" }] : []), ...lineNames(catalog).map((name) => ({ id: name, name }))];
  const found = line === SALE ? sale : items.filter((p) => !line || lineOf(p) === line);
  const more = error ? <PartError error={error} onRetry={reload} /> : !done && <Loading />;
  return (
    <Screen
      title="Danh mục"
      tabs
      head={
        <>
          <div className="head-title">
            <h1>Danh mục</h1>
          </div>
          {items.length > 0 && <Chips items={chips} value={line} onPick={(id) => find({ line: id })} />}
        </>
      }
    >
      <CatalogGate catalog={catalog} storeError={store.error}>
        {() => (
          <div key={line} className={line !== firstLine.current ? "arrive" : ""}>
            <SearchResults found={found} done={done} more={more} freeFrom={store.data?.free_ship_from} onShowAll={() => find({ line: "" })} />
          </div>
        )}
      </CatalogGate>
    </Screen>
  );
}
