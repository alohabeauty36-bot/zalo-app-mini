import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useNavigationType, type Location } from "react-router-dom";
import { useLocation } from "zmp-ui";

/** Khách tắt hiệu ứng trong cài đặt điện thoại thì app cũng tắt. */
export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const EASE = "cubic-bezier(.2, .8, .2, 1)";
const canSlide = "startViewTransition" in document;

/** Các màn hình có thanh mục chính ở dưới. */
export const TAB_PATHS = ["/", "/danh-muc", "/gio-hang", "/tai-khoan"];
const isTab = (path: string) => TAB_PATHS.includes(path);
/** Trang sản phẩm cũng có thanh dưới, tính là đang ở mục Trang chủ. */
export const hasTabs = (path: string) => isTab(path) || path.startsWith("/san-pham/");

// Vuốt cạnh màn hình để quay lại: điện thoại đã tự trượt trang nên app không trượt thêm lần nữa.
let swiped = false;
window.addEventListener("popstate", (e) => (swiped = !!(e as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition));

/** Ảnh của món đang mở, để phóng từ kệ sang trang sản phẩm và ngược lại. Chỉ lấy ảnh đang thấy trên màn hình. */
const photoOf = (path: string) => {
  const id = path.match(/^\/san-pham\/([^/]+)/)?.[1];
  if (!id) return null;
  const all = document.querySelectorAll<HTMLElement>(`[data-photo="${CSS.escape(decodeURIComponent(id))}"]`);
  return [...all].find((el) => {
    const { left, right, top, bottom } = el.getBoundingClientRect();
    return left < window.innerWidth && right > 0 && top < window.innerHeight && bottom > 0;
  });
};

/**
 * Địa chỉ đang vẽ trên màn hình. Khi khách chuyển trang, giữ trang cũ thêm một khung hình để chụp lại,
 * rồi mới đổi sang trang mới và cho hai trang trượt qua nhau. Kiểu trượt ở app.css, theo data-nav.
 * Điện thoại cũ không có hiệu ứng này thì trang mới hiện dần.
 */
export function useShownLocation(): Location {
  const location = useLocation() as Location;
  const type = useNavigationType();
  const [shown, setShown] = useState(location);

  useLayoutEffect(() => {
    if (location === shown) return;
    const from = shown.pathname;
    const to = location.pathname;
    const skip = !canSlide || swiped || calm() || from === to;
    swiped = false;
    if (skip) return setShown(location);

    const path = [to, from].find((p) => p.startsWith("/san-pham/")) ?? "";
    const before = photoOf(path);
    const back = type === "POP" || (type === "REPLACE" && isTab(to));
    const root = document.documentElement;
    root.dataset.nav = isTab(from) && isTab(to) ? "tab" : back ? "back" : "push";
    root.toggleAttribute("data-bars", hasTabs(from) && hasTabs(to)); // hai trang đều có thanh dưới thì thanh đứng yên
    if (before) before.style.viewTransitionName = "photo";
    let after: HTMLElement | null | undefined;
    const move = document.startViewTransition(() => {
      flushSync(() => setShown(location));
      if (before) before.style.viewTransitionName = "";
      after = before && photoOf(path);
      if (after) {
        after.style.viewTransitionName = "photo";
        root.dataset.nav = "photo";
      }
    });
    move.ready.catch(() => {});
    move.finished.finally(() => {
      if (after) after.style.viewTransitionName = "";
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);
  return shown;
}

/** Ảnh món bay vào giỏ. from: nút vừa bấm, ảnh lấy trong khung gần nhất. */
export function flyToBag(from: Element) {
  const image = from.closest(".tile, .line, .screen")?.querySelector<HTMLImageElement>(".photo img");
  const bag = document.querySelector("[data-bag]");
  if (!image || !bag || calm()) return;
  const a = image.getBoundingClientRect();
  const b = bag.getBoundingClientRect();
  const size = Math.min(a.width, 96);
  const x = a.left + (a.width - size) / 2;
  const y = Math.max(a.top + (a.height - size) / 2, 0);
  // Lớp ngoài đi ngang đều, lớp trong đi dọc nhanh dần, gộp lại thành đường cong.
  const outer = document.createElement("div");
  outer.className = "flying";
  outer.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px`;
  const inner = image.cloneNode() as HTMLImageElement;
  outer.append(inner);
  document.body.append(outer);
  const dx = b.left + b.width / 2 - x - size / 2;
  const dy = b.top + b.height / 2 - y - size / 2;
  const time = { duration: 560, fill: "forwards" } as const;
  outer.animate({ transform: ["none", `translateX(${dx}px)`] }, { ...time, easing: "cubic-bezier(.3, .2, .6, 1)" });
  inner
    .animate({ transform: ["none", `translateY(${dy}px) scale(.18)`], opacity: [1, 1, 0.4] }, { ...time, easing: dy > 0 ? "cubic-bezier(.5, -.25, .8, .6)" : "cubic-bezier(.3, .4, .5, 1)" })
    .finished.finally(() => outer.remove());
}

/** Nảy nhẹ một cái, dùng cho tim và số trên giỏ. */
export const pop = (el: Element | null | undefined, delay = 0) => {
  if (el && !calm()) el.animate({ transform: ["none", "scale(1.32)", "scale(.92)", "none"] }, { duration: 380, delay, easing: "ease-out" });
};

/** Thu một dòng lại rồi mới bỏ, để các dòng dưới trượt lên. */
export async function collapse(el: HTMLElement | null) {
  if (!el || calm()) return;
  const { height, paddingTop, paddingBottom } = getComputedStyle(el);
  el.style.overflow = "hidden";
  await el
    .animate(
      [
        { height, paddingTop, paddingBottom, opacity: 1 },
        { opacity: 0, offset: 0.5 },
        { height: "0px", paddingTop: "0px", paddingBottom: "0px", opacity: 0 },
      ],
      { duration: 260, easing: EASE, fill: "forwards" },
    )
    .finished.catch(() => {});
}

/** Số chạy tới giá trị mới. start: số lúc mới hiện, bỏ trống thì hiện ngay. */
export function Count({ value, start, format }: { value: number; start?: number; format: (value: number) => string }) {
  const [shown, setShown] = useState(start === undefined || calm() ? value : start);
  const now = useRef(shown);
  useEffect(() => {
    const from = now.current;
    if (from === value) return;
    const put = (n: number) => setShown((now.current = n));
    if (calm()) return put(value);
    let frame = 0;
    const began = performance.now();
    const step = (time: number) => {
      const part = Math.min(Math.max((time - began) / 420, 0), 1);
      put(part === 1 ? value : Math.round(from + (value - from) * (1 - (1 - part) ** 3)));
      if (part < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <>{format(shown)}</>;
}
