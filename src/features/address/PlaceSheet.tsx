import { useMemo, useRef, useState } from "react";
import { Icon } from "../../components/Icon";
import { Sheet } from "../../components/Sheet";
import type { PROVINCES, Unit } from "./places";
import { placeRows, searchPlaces } from "./searchPlaces";

/** Bảng chọn tỉnh thành hoặc xã phường, có ô tìm. */
export function PlaceSheet({ title, units, chosen, onPick, onClose }: { title: string; units: Unit[] | typeof PROVINCES; chosen: string; onPick: (code: string) => void; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const done = useRef(false);
  // Bấm nhanh hai lần chỉ tính một, không thì lùi mất cả màn hình đặt hàng.
  const once = (action: () => void) => () => {
    if (done.current) return;
    done.current = true;
    action();
  };
  const close = once(onClose);

  const rows = useMemo(() => placeRows(units), [units]);
  const shown = searchPlaces(rows, query);

  return (
    <Sheet title={title} onClose={close}>
      <label className="search">
        <Icon name="search" size={20} />
        <input type="search" aria-label="Tìm theo tên" placeholder="Tìm theo tên" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      {shown.length ? (
        <ul>
          {shown.map((r) => (
            <li key={r.code}>
              <button type="button" aria-pressed={r.code === chosen} onClick={once(() => onPick(r.code))}>
                <span>
                  {r.name}
                  {r.old && <small>Gồm cả {r.old} cũ</small>}
                </span>
                {r.code === chosen && <Icon name="check" size={20} />}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="none">Không có tên này. Nhiều nơi đã đổi tên khi sáp nhập, bạn tìm theo tên mới trên VNeID hoặc hỏi cửa hàng.</p>
      )}
    </Sheet>
  );
}
