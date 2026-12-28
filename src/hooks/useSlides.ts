import { useRef, useState } from "react";
import { calm } from "../components/motion";

/** Dải trượt ngang bắt từng tấm. index là tấm đang xem. */
export function useSlides() {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const step = () => {
    const [a, b] = track.current?.children ?? [];
    return a && b ? (b as HTMLElement).offsetLeft - (a as HTMLElement).offsetLeft : 0;
  };
  const onScroll = () => step() && setIndex(Math.round(track.current!.scrollLeft / step()));
  const show = (i: number) => {
    track.current?.scrollTo({ left: i * step(), behavior: calm() ? "auto" : "smooth" });
  };
  return { track, index, onScroll, show };
}
