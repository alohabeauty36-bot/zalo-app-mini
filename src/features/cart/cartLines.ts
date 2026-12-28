import type { ProductCard, ProductDetail } from "../../services/api";
import { cardOf, pick } from "../product/catalog";
import { loadProduct } from "../product/loadProduct";
import { cartKey } from "./CartProvider";

type Line = { product_id: string; variant_id?: number; quantity: number };
export type CartLine = Line & { product: (ProductDetail & { variant_id?: number }) | null };

/** Giá mới nhất của từng món, đúng loại khách chọn. product trống là không còn bán. */
export const loadCart = async (items: Line[]): Promise<CartLine[]> => {
  const ids = [...new Set(items.map((i) => i.product_id))]; // hai loại của một sản phẩm chỉ hỏi một lần
  const found = new Map(await Promise.all(ids.map(async (id) => [id, await loadProduct(id)] as const)));
  return items.map((item) => {
    const product = found.get(item.product_id);
    return { ...item, product: product ? pick(product, item.variant_id) : null };
  });
};

/** Tiền hàng trước khi giảm. Món không còn bán thì không tính. */
export const goodsOf = (lines: { product?: ProductCard | null; quantity: number }[]) => lines.reduce((sum, l) => sum + (l.product?.price ?? 0) * l.quantity, 0);

/** Món để hiện trong lúc chờ loadCart: bản vừa hỏi, chưa có thì lấy ở trang chủ. undefined là chưa biết gì. */
export const productOf = (lines: CartLine[] | undefined, item: Line): ProductCard | null | undefined => {
  const line = lines?.find((l) => cartKey(l) === cartKey(item));
  if (line) return line.product;
  const card = cardOf(item.product_id);
  return card && pick(card, item.variant_id);
};
