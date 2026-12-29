import { useLayoutEffect, useState } from "react";
import { useScrolled } from "../../hooks/useScrolled";

type View = { line: string; word: string; scroll: number };

// Giữ ngoài màn hình để xem một món rồi quay lại vẫn đúng chỗ đang xem.
const views: Record<"home" | "category", View> = { home: { line: "", word: "", scroll: 0 }, category: { line: "", word: "", scroll: 0 } };

/** Cuộn qua tên cửa hàng thì đầu trang chủ thu lại, chỉ còn ô tìm. */
const COMPACT_AT = 36;

/** Đặt sẵn danh mục sẽ hiện khi mở màn hình Danh mục. */
export const openLine = (line: string) => {
  views.category = { line, word: "", scroll: 0 };
};

/** Danh mục đang chọn, chữ đang tìm và chỗ đang cuộn của trang chủ hoặc màn hình Danh mục. */
export function useShopView(name: keyof typeof views) {
  const [{ line, word }, setView] = useState(views[name]);
  const compact = useScrolled(COMPACT_AT);

  const find = (change: Partial<View>) => {
    views[name] = { ...views[name], scroll: 0, ...change };
    setView(views[name]);
    document.querySelector(".screen")!.scrollTop = 0;
  };

  useLayoutEffect(() => {
    const screen = document.querySelector(".screen")!;
    screen.scrollTop = views[name].scroll;
    const remember = () => {
      views[name].scroll = screen.scrollTop;
    };
    screen.addEventListener("scroll", remember, { passive: true });
    return () => screen.removeEventListener("scroll", remember);
  }, [name]);

  return { line, word, compact, find };
}
