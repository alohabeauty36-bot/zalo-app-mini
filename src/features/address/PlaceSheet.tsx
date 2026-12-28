import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../../components/Icon";
import type { PROVINCES, Unit } from "./places";
import { placeRows, searchPlaces } from "./searchPlaces";

/** Bảng chọn tỉnh thành hoặc xã phường, có ô tìm. */
export function PlaceSheet({ title, units, chosen, onPick, onClose }: { title: string; units: Unit[] | typeof PROVINCES; chosen: string; onPick: (code: string) => void; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const done = useRef(false);
  // Bấm nhanh hai lần chỉ tính một, không thì lùi mất cả màn hình đặt hàng.
  const once = (action: () => void) => () => {
    if (done.current) return;
    done.current = true;
    action();
  };
  const close = once(onClose);

  useEffect(() => {
    const app = document.getElementById("app")!;
    const before = document.activeElement as HTMLElement | null;
    app.inert = true; // phần phía sau không bấm, không đọc tới được khi bảng đang mở
    box.current!.focus({ preventScroll: true });
    box.current!.querySelector("[aria-pressed=true]")?.scrollIntoView({ block: "center" });
    return () => {
      app.inert = false;
      before?.focus({ preventScroll: true });
    };
  }, []);

  const rows = useMemo(() => placeRows(units), [units]);
  const shown = searchPlaces(rows, query);

  return createPortal(
    <>
      <div className="sheet-back" onClick={close} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={box} onKeyDown={(e) => e.key === "Escape" && close()}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="link" onClick={close}>
            Đóng
          </button>
        </div>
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
      </div>
    </>,
    document.body,
  );
}
