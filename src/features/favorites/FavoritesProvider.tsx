import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useSnackbar } from "zmp-ui";
import { Icon } from "../../components/Icon";
import { pop } from "../../components/motion";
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

export function Heart({ id, name }: { id: string; name: string }) {
  const { ids, toggle } = useFavorites();
  const { openSnackbar } = useSnackbar();
  const on = ids.includes(id);
  return (
    <button
      type="button"
      className={`heart${on ? " on" : ""}`}
      aria-label={`Yêu thích ${name}`}
      aria-pressed={on}
      onClick={(e) => {
        if (!on) pop(e.currentTarget.firstElementChild);
        toggle(id);
        openSnackbar({ type: "success", text: on ? "Đã bỏ khỏi yêu thích" : "Đã lưu vào yêu thích" });
      }}
    >
      <span>
        <Icon name="heart" size={20} />
      </span>
    </button>
  );
}
