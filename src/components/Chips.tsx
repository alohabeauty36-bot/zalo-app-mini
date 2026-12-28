import { useLayoutEffect, useRef } from "react";
import { calm } from "../motion";

/** Menu ngang. Nền của mục đang chọn trượt sang mục vừa bấm, mục đó cũng được kéo vào giữa. */
export function Chips({ items, value, onPick }: { items: { id: string; name: string }[]; value: string; onPick: (id: string) => void }) {
  const row = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLElement>(null);
  const placed = useRef(false);
  const names = items.map((i) => i.name).join();
  useLayoutEffect(() => {
    const on = row.current!.querySelector<HTMLElement>("[aria-pressed=true]");
    const mark = pill.current!;
    mark.hidden = !on;
    if (!on) return;
    const put = () => {
      mark.style.width = `${on.offsetWidth}px`;
      mark.style.transform = `translateX(${on.offsetLeft}px)`;
    };
    put();
    row.current!.scrollTo({ left: on.offsetLeft - (row.current!.clientWidth - on.offsetWidth) / 2, behavior: placed.current && !calm() ? "smooth" : "auto" });
    // Lần đầu đặt thẳng vào chỗ, các lần sau mới trượt.
    if (!placed.current) requestAnimationFrame(() => mark.classList.add("moves"));
    placed.current = true;
    const watch = new ResizeObserver(put); // font tải xong thì chữ đổi bề rộng
    watch.observe(on);
    return () => watch.disconnect();
  }, [value, names]);
  return (
    <div className="chips" ref={row}>
      <i ref={pill} />
      {items.map(({ id, name }) => (
        <button key={id} type="button" className="chip" aria-pressed={id === value} onClick={() => onPick(id)}>
          {name}
        </button>
      ))}
    </div>
  );
}
