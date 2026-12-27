import { useEffect, useState } from "react";
import { getProducts, type ProductCard } from "./api";

type Catalog = { items: ProductCard[]; page: number; total: number; error?: unknown };

// Kệ hàng và ô tìm kiếm cần đủ sản phẩm nên tải lần lượt mọi trang, giữ trong bộ nhớ để chuyển tab không phải tải lại.
let catalog: Catalog = { items: [], page: 0, total: 1 };
let busy = false;
let listener: (() => void) | null = null;

const set = (next: Catalog) => {
  catalog = next;
  listener?.();
};

async function load() {
  if (busy) return;
  busy = true;
  if (catalog.error) set({ ...catalog, error: undefined });
  try {
    while (catalog.page < catalog.total) {
      const next = await getProducts(catalog.page + 1);
      const known = new Set(catalog.items.map((p) => p.id));
      set({ items: [...catalog.items, ...next.items.filter((p) => !known.has(p.id))], page: next.page, total: next.total_pages });
    }
  } catch (error) {
    set({ ...catalog, error });
  } finally {
    busy = false;
  }
}

/** Danh sách sản phẩm của trang chủ. done là đã tải hết. */
export function useCatalog() {
  const [state, setState] = useState(catalog);
  useEffect(() => {
    listener = () => setState(catalog);
    listener();
    load();
    return () => {
      listener = null;
    };
  }, []);
  return { ...state, done: state.page >= state.total, reload: load };
}

const LINES: Record<string, string> = { Trà: "tra", "Cà phê": "ca-phe", "Ngũ cốc": "ngu-coc" };
export const LINE_NAMES = [...Object.keys(LINES), "Khác"];
/** Loại hàng lạ hoặc trống thì xếp vào kệ Khác. */
export const lineOf = (p: { product_line: string }) => (LINES[p.product_line] ? p.product_line : "Khác");
/** Lớp CSS mang màu của kệ. */
export const lineClass = (line: string) => `line-${LINES[line] ?? "khac"}`;

/** Bỏ dấu để gõ "tra sen" vẫn ra "Trà sen". */
export const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/đ/g, "d")
    .trim();
