import { useEffect, useState } from "react";
import { getCategories, getProducts, type ProductCard } from "../../services/api";
import { number } from "../../utils/format";

// categories trống khi chưa hỏi xong, hoặc máy chủ bản cũ chưa có API danh mục.
type Catalog = { categories: string[]; items: ProductCard[]; page: number; total: number; error?: unknown };

// Kệ hàng và ô tìm kiếm cần đủ sản phẩm nên tải lần lượt mọi trang, giữ trong bộ nhớ để chuyển tab không phải tải lại.
let catalog: Catalog = { categories: [], items: [], page: 0, total: 1 };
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
  if (!catalog.categories.length) {
    // Không chờ: chưa có danh mục thì menu xếp theo sản phẩm đã tải.
    getCategories().then((r) => set({ ...catalog, categories: r.items.map((c) => c.name) }), () => {});
  }
  try {
    while (catalog.page < catalog.total) {
      const next = await getProducts(catalog.page + 1);
      const known = new Set(catalog.items.map((p) => p.id));
      set({ ...catalog, items: [...catalog.items, ...next.items.filter((p) => !known.has(p.id))], page: next.page, total: next.total_pages });
    }
  } catch (error) {
    set({ ...catalog, error });
  } finally {
    busy = false;
  }
}

/** Tên, ảnh, giá của món đã tải ở trang chủ, để hiện ngay trong lúc hỏi máy chủ bản mới nhất. */
export const cardOf = (id: string) => catalog.items.find((p) => p.id === id);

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

/** Bán ít hơn số này thì không khoe. */
const SOLD_FROM = 10;
export const soldText = ({ sold = 0 }: Pick<ProductCard, "sold">) => (sold >= SOLD_FROM ? `Đã bán ${number(sold)}` : "");

type Picked<T> = T & { variant_id?: number };
/**
 * Món với đúng tên, giá, tình trạng của loại khách chọn. Chưa chọn thì lấy loại rẻ nhất còn hàng, giống máy chủ.
 * null là loại đó không còn bán.
 */
export function pick<T extends ProductCard>(p: T, variantId?: number): Picked<T> | null {
  if (!p.variants?.length) return variantId ? null : p;
  const v = variantId ? p.variants.find((v) => v.id === variantId) : [...p.variants].sort((a, b) => Number(b.in_stock) - Number(a.in_stock) || a.price - b.price)[0];
  return v ? { ...p, ...v, id: p.id, name: `${p.name} (${v.name})`, variant_id: v.id, variants: undefined } : null;
}

/** Thứ tự menu khi máy chủ bản cũ chưa có API danh mục. */
const LINES = ["Trà", "Cà phê", "Ngũ cốc"];
const OTHER = "Khác";
/** Danh mục của sản phẩm. Chưa xếp thì vào kệ Khác. */
export const lineOf = (p: { product_line: string }) => p.product_line || OTHER;
/** Danh mục để hiện: danh mục theo thứ tự cửa hàng đặt, rồi danh mục chỉ thấy ở sản phẩm, kệ Khác tự thêm thì đứng cuối. */
export const lineNames = ({ categories, items }: Pick<Catalog, "categories" | "items">) => {
  const used = new Set(items.map(lineOf));
  const other = used.delete(OTHER) ? [OTHER] : [];
  return [...new Set([...(categories.length ? categories : LINES.filter((name) => used.has(name))), ...used, ...other])];
};

/** Mục Đang giảm giá trong menu. Có dấu * để không trùng tên danh mục cửa hàng tự đặt. */
export const SALE = "*giam-gia";
export const saleOff = (p: ProductCard) => (p.old_price ? Math.round((1 - p.price / p.old_price) * 100) : 0);
/** Món đang giảm và còn hàng, giảm nhiều đứng trước. */
export const onSale = (items: ProductCard[]) => items.filter((p) => p.old_price && p.in_stock).sort((a, b) => saleOff(b) - saleOff(a));

const DAY = 86400000;
/** Còn giảm giá tới khi nào: gần hết thì đếm ngày, còn lâu thì ghi ngày. Trống khi cửa hàng chưa định ngày. */
export const saleEnds = ({ sale_until }: ProductCard) => {
  if (!sale_until) return "";
  const end = new Date(sale_until);
  const days = Math.ceil((end.getTime() - Date.now()) / DAY);
  if (days < 1) return "";
  return days === 1 ? "Chỉ còn hôm nay" : days <= 7 ? `Còn ${days} ngày` : `Đến ${end.toLocaleDateString("vi-VN", { day: "numeric", month: "numeric" })}`;
};

/** Hết giảm trong vòng 3 ngày thì đếm ngược, trả lúc hết. Còn lâu hoặc chưa định ngày thì trống. */
export const saleSoon = ({ sale_until }: Pick<ProductCard, "sale_until">) => {
  const left = sale_until ? new Date(sale_until).getTime() - Date.now() : 0;
  return left > 0 && left < 3 * DAY ? sale_until! : "";
};
/** Cả kệ hết giảm cùng một lúc thì mới đếm ngược chung, để khách không hiểu nhầm. */
export const saleEndsTogether = (items: ProductCard[]) => (items.length && items.every((p) => p.sale_until === items[0].sale_until) ? saleSoon(items[0]) : "");

/** Bỏ dấu để gõ "tra sen" vẫn ra "Trà sen". */
export const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/đ/g, "d")
    .trim();
