import { useLayoutEffect, useRef, useState } from "react";
import { Icon } from "../../components/Icon";

/** Mô tả dài thì chỉ hiện vài dòng đầu, khách bấm Xem thêm mới mở hết. */
export function Description({ text }: { text: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  useLayoutEffect(() => {
    const p = box.current!.querySelector("p")!;
    if (open) return;
    const check = () => setLong(p.scrollHeight > p.clientHeight + 2);
    check();
    const watch = new ResizeObserver(check); // xoay máy hoặc font tải xong thì số dòng đổi
    watch.observe(p);
    return () => watch.disconnect();
  }, [text, open]);
  const toggle = () => {
    setOpen(!open);
    // Đang đọc ở cuối mà thu gọn thì đưa khách về đầu phần mô tả.
    if (open) requestAnimationFrame(() => box.current?.scrollIntoView({ block: "nearest" }));
  };
  return (
    <div className="block about arrive" ref={box}>
      <h2>Mô tả sản phẩm</h2>
      <p className={`prose${open ? "" : " short"}${long && !open ? " faded" : ""}`}>{text}</p>
      {long && (
        <button type="button" aria-expanded={open} onClick={toggle}>
          {open ? "Thu gọn" : "Xem thêm"} <Icon name="right" size={16} />
        </button>
      )}
    </div>
  );
}
