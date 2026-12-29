import { useEffect, useState } from "react";

/** Màn hình đã cuộn quá limit điểm ảnh. */
export function useScrolled(limit: number) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const screen = document.querySelector(".screen")!;
    const check = () => setPast(screen.scrollTop > limit);
    check();
    screen.addEventListener("scroll", check, { passive: true });
    return () => screen.removeEventListener("scroll", check);
  }, [limit]);
  return past;
}
