import { useSnackbar } from "zmp-ui";
import { Icon } from "../../components/Icon";
import { pop } from "../../components/motion";
import { useFavorites } from "./FavoritesProvider";

/** Trái tim lưu hoặc bỏ yêu thích. */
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
