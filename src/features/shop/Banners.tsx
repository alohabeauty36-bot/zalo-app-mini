import { useEffect, useRef, useState } from "react";
import { useNavigate } from "zmp-ui";
import { calm } from "../../components/motion";
import { useSlides } from "../../hooks/useSlides";
import type { Banner } from "../../services/api";

const EVERY = 4000;

/** Banner chạy ở trang chủ. Tự sang tấm sau mỗi 4 giây, khách chạm vào thì dừng hẳn để khỏi giật khi đang xem. */
export function Banners({ items, openLine }: { items: Banner[]; openLine: (line: string) => void }) {
  const navigate = useNavigate();
  const { track, index, onScroll, show } = useSlides();
  const [stopped, setStopped] = useState(() => calm());
  const [broken, setBroken] = useState<number[]>([]);
  const shown = items.filter((b) => b.image && !broken.includes(b.id));

  const next = useRef(() => {});
  next.current = () => show((index + 1) % shown.length);
  useEffect(() => {
    if (stopped || shown.length < 2) return;
    const timer = setInterval(() => next.current(), EVERY);
    return () => clearInterval(timer);
  }, [stopped, shown.length]);

  if (!shown.length) return null;
  const open = ({ type, value }: Banner["link"]) => {
    if (type === "product") navigate(`/san-pham/${encodeURIComponent(value)}`);
    if (type === "line") openLine(value);
    if (type === "points") navigate("/diem");
  };
  const stop = () => setStopped(true);
  return (
    <section className="banners" aria-label="Banner của cửa hàng">
      <div className="banner-track" ref={track} onScroll={onScroll} onPointerDown={stop} onWheel={stop} onFocus={stop}>
        {shown.map((b) => {
          const image = <img src={b.image} alt={b.alt} onError={() => setBroken((old) => [...old, b.id])} />;
          return b.link.type === "none" ? (
            <div key={b.id}>{image}</div>
          ) : (
            <button key={b.id} type="button" onClick={() => open(b.link)}>
              {image}
            </button>
          );
        })}
      </div>
      {shown.length > 1 && (
        <div className="dots">
          {shown.map((b, i) => (
            <button
              key={b.id}
              type="button"
              aria-label={`Banner ${i + 1}`}
              aria-current={i === index}
              onClick={() => {
                stop();
                show(i);
              }}
            >
              <i style={i === index && !stopped ? { animationDuration: `${EVERY}ms` } : undefined} className={stopped ? "" : "running"} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
