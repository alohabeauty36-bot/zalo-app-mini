import { useLayoutEffect, useState } from "react";

// Giữ ngoài màn hình để xem một món rồi quay lại vẫn đúng chỗ đang xem.
let view = { line: "", word: "", scroll: 0 };

/** Cuộn qua tên cửa hàng thì đầu trang thu lại, chỉ còn ô tìm và menu. */
const COMPACT_AT = 36;

/** Đặt sẵn kệ sẽ hiện khi mở trang chủ. */
export const openLine = (line: string) => {
  view = { line, word: "", scroll: 0 };
};

/** Kệ đang chọn, chữ đang tìm và chỗ đang cuộn của trang chủ. */
export function useShopView() {
  const [{ line, word }, setView] = useState(view);
  const [compact, setCompact] = useState(view.scroll > COMPACT_AT);

  const find = (change: Partial<typeof view>) => {
    view = { ...view, scroll: 0, ...change };
    setView(view);
    document.querySelector(".screen")!.scrollTop = view.scroll;
  };

  useLayoutEffect(() => {
    const screen = document.querySelector(".screen")!;
    screen.scrollTop = view.scroll;
    const remember = () => {
      view.scroll = screen.scrollTop;
      setCompact(view.scroll > COMPACT_AT);
    };
    screen.addEventListener("scroll", remember, { passive: true });
    return () => screen.removeEventListener("scroll", remember);
  }, []);

  return { line, word, compact, find };
}
