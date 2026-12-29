import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Icon } from "../../components/Icon";
import type { ProductCard } from "../../services/api";
import { ProductTile } from "../product/ProductTile";

// Chỗ đang xem của từng kệ, để quay lại đúng món vừa mở.
const shelfScroll = new Map<string, number>();

const ON_SHELF = 10;

/** Một dải món trượt ngang. aside: phần cạnh tên kệ. onOpen trống là kệ đã hiện đủ món, không có nút xem tất cả. */
export function Shelf({ name, items, aside, freeFrom, onOpen, className = "" }: { name: string; items: ProductCard[]; aside?: ReactNode; freeFrom?: number; onOpen?: () => void; className?: string }) {
  const row = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    row.current!.scrollLeft = shelfScroll.get(name) ?? 0;
  }, [name]);
  return (
    <section className={`shelf ${className}`}>
      <div className="shelf-head">
        <h2>{name}</h2>
        {aside}
        {onOpen && (
          <button type="button" onClick={onOpen}>
            Xem hết <Icon name="right" size={16} />
          </button>
        )}
      </div>
      <div className="shelf-row" ref={row} onScroll={(e) => shelfScroll.set(name, e.currentTarget.scrollLeft)}>
        {items.slice(0, ON_SHELF).map((p) => (
          <ProductTile key={p.id} product={p} freeFrom={freeFrom} />
        ))}
      </div>
    </section>
  );
}
