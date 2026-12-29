import { Photo } from "../../components/Photo";
import type { ProductCard } from "../../services/api";
import { lineOf } from "../product/catalog";

/** Danh mục nổi bật, lấy ảnh của món đầu tiên có ảnh trong danh mục đó. */
export const LineIcons = ({ lines, items, onLine }: { lines: string[]; items: ProductCard[]; onLine: (line: string) => void }) => (
  <nav className="line-icons" aria-label="Danh mục">
    {lines.map((name) => (
      <button key={name} type="button" onClick={() => onLine(name)}>
        <Photo src={items.find((p) => lineOf(p) === name && p.image)?.image ?? ""} />
        <span>{name}</span>
      </button>
    ))}
  </nav>
);
