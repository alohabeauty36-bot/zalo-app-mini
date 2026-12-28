import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { NewOrder } from "./api";
import { pop } from "./motion";
import { read, write } from "./storage";

type CartItem = NewOrder["items"][number];
type Cart = {
  items: CartItem[];
  setQuantity: (productId: string, quantity: number) => void;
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
  const setQuantity = (product_id: string, quantity: number) =>
    setItems((old) => {
      const item = { product_id, quantity: Math.min(quantity, MAX_QUANTITY) };
      if (quantity <= 0) return old.filter((i) => i.product_id !== product_id);
      return old.some((i) => i.product_id === product_id) ? old.map((i) => (i.product_id === product_id ? item : i)) : [...old, item];
    });

  const add = (more: CartItem[]) => {
    const next = new Map(items.map((i) => [i.product_id, i.quantity]));
    let problem = "";
    for (const { product_id, quantity } of more) {
      const now = next.get(product_id) ?? 0;
      if (!now && next.size >= MAX_PRODUCTS) problem = `Mỗi đơn tối đa ${MAX_PRODUCTS} sản phẩm khác nhau.`;
      else if (now + quantity > MAX_QUANTITY) problem = `Mỗi sản phẩm đặt tối đa ${MAX_QUANTITY}, trong giỏ đang có ${now}.`;
      else next.set(product_id, now + quantity);
    }
    setItems([...next].map(([product_id, quantity]) => ({ product_id, quantity })));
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
