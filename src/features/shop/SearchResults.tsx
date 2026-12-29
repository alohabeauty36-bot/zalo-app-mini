import type { ReactNode } from "react";
import type { ProductCard } from "../../services/api";
import { ProductTile } from "../product/ProductTile";

/** Món của danh mục đang chọn hoặc đúng chữ đang tìm. more: phần báo đang tải tiếp hoặc lỗi. */
export const SearchResults = ({ found, done, more, freeFrom, onShowAll }: { found: ProductCard[]; done: boolean; more: ReactNode; freeFrom?: number; onShowAll: () => void }) => (
  <>
    <div className="grid">
      {found.map((p) => (
        <ProductTile key={p.id} product={p} freeFrom={freeFrom} />
      ))}
    </div>
    {more}
    {done && !found.length && (
      <div className="part-error">
        <h2>Không tìm thấy món nào</h2>
        <p>Thử từ ngắn hơn, ví dụ "trà" hoặc "phin".</p>
        <button type="button" className="btn second" onClick={onShowAll}>
          Xem tất cả
        </button>
      </div>
    )}
  </>
);
