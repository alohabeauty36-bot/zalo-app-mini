import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

/** Bảng trượt từ dưới lên. short: chỉ cao bằng nội dung, không thì phủ gần hết màn hình. */
export function Sheet({ title, short = false, onClose, children }: { title: string; short?: boolean; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);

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

  return createPortal(
    <>
      <div className="sheet-back" onClick={onClose} />
      <div className={`sheet${short ? " short" : ""}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={box} onKeyDown={(e) => e.key === "Escape" && onClose()}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="link" onClick={onClose}>
            Đóng
          </button>
        </div>
        {children}
      </div>
    </>,
    document.body,
  );
}
