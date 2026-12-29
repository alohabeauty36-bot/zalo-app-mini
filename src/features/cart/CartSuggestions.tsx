import type { ProductCard } from "../../services/api";
import { useCatalog } from "../product/catalog";
import { Shelf } from "../shop/Shelf";
import { useCart } from "./CartProvider";

const COUNT = 6;

/** Món còn hàng chưa có trong giỏ: món vừa đủ phần còn thiếu đứng trước, rồi tới món gần đủ nhất. */
const suggest = (items: ProductCard[], inCart: string[], missing: number) => {
  const short = (p: ProductCard) => (p.price >= missing ? 0 : 1);
  return items
    .filter((p) => p.in_stock && !inCart.includes(p.id))
    .sort((a, b) => short(a) - short(b) || (short(a) ? b.price - a.price : a.price - b.price))
    .slice(0, COUNT);
};

/** Gợi ý mua thêm cho đủ mức miễn phí giao hoặc mức giảm giá. missing: tiền hàng còn thiếu. */
export function CartSuggestions({ missing, freeFrom }: { missing: number; freeFrom?: number }) {
  const { items } = useCatalog();
  const cart = useCart();
  const list = suggest(items, cart.items.map((i) => i.product_id), missing);
  return list.length ? <Shelf name="Mua thêm cho đủ" items={list} freeFrom={freeFrom} /> : null;
}
