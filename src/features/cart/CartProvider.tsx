import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { pop } from "../../components/motion";
import type { NewOrder } from "../../services/api";
import { read, write } from "../../services/storage";

type CartItem = NewOrder["items"][number];
type CartKey = Pick<CartItem, "product_id" | "variant_id">;
/** Hai loại của cùng một sản phẩm là hai dòng riêng trong giỏ. */
export const cartKey = (i: CartKey) => `${i.product_id}|${i.variant_id ?? ""}`;
type Cart = {
  items: CartItem[];
  setQuantity: (item: CartKey, quantity: number) => void;
  /** Cộng thêm nhiều món. Trả câu báo khi có món vượt giới hạn của một đơn, "" là đã thêm hết. */
  add: (more: CartItem[]) => string;
  clear: () => void;
};

const MAX_PRODUCTS = 50;
export const MAX_QUANTITY = 99;
const KEY = "gio-hang";

const Context = createContext<Cart>(null!);
export const useCart = () => useContext(Context);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState(() => read<CartItem[]>(KEY, []));
  useEffect(() => write(KEY, items), [items]);

  /** Số lượng 0 là bỏ khỏi giỏ. */
  const setQuantity = ({ product_id, variant_id }: CartKey, quantity: number) =>
    setItems((old) => {
      const item = { product_id, variant_id, quantity: Math.min(quantity, MAX_QUANTITY) };
      const key = cartKey(item);
      if (quantity <= 0) return old.filter((i) => cartKey(i) !== key);
      return old.some((i) => cartKey(i) === key) ? old.map((i) => (cartKey(i) === key ? item : i)) : [...old, item];
    });

  const add = (more: CartItem[]) => {
    const next = new Map(items.map((i) => [cartKey(i), i]));
    let problem = "";
    for (const { product_id, variant_id, quantity } of more) {
      const key = cartKey({ product_id, variant_id });
      const now = next.get(key)?.quantity ?? 0;
      if (!now && next.size >= MAX_PRODUCTS) problem = `Mỗi đơn tối đa ${MAX_PRODUCTS} sản phẩm khác nhau.`;
      else if (now + quantity > MAX_QUANTITY) problem = `Mỗi sản phẩm đặt tối đa ${MAX_QUANTITY}, trong giỏ đang có ${now}.`;
      else next.set(key, { product_id, variant_id, quantity: now + quantity });
    }
    setItems([...next.values()]);
    return problem;
  };

  return <Context.Provider value={{ items, setQuantity, add, clear: () => setItems([]) }}>{children}</Context.Provider>;
}

/** Số món trên biểu tượng giỏ, nảy lên khi ảnh món vừa bay tới. */
export function BagBadge() {
  const { items } = useCart();
  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  const badge = useRef<HTMLElement>(null);
  const last = useRef(count);
  useEffect(() => {
    if (count > last.current) pop(badge.current, 460);
    last.current = count;
  }, [count]);
  return count > 0 ? (
    <b className="badge" ref={badge}>
      {count > 99 ? "99+" : count}
    </b>
  ) : null;
}
