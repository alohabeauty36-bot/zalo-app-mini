import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { read, write } from "../../services/storage";

/** Sản phẩm yêu thích lưu trên điện thoại của khách, món mới lưu đứng đầu. Không cần đăng nhập. */
const KEY = "yeu-thich";
const Context = createContext<{ ids: string[]; toggle: (id: string) => void }>(null!);
export const useFavorites = () => useContext(Context);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState(() => read<string[]>(KEY, []));
  useEffect(() => write(KEY, ids), [ids]);
  const toggle = (id: string) => setIds((old) => (old.includes(id) ? old.filter((i) => i !== id) : [id, ...old]));
  return <Context.Provider value={{ ids, toggle }}>{children}</Context.Provider>;
}
