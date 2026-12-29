import { useEffect, useState } from "react";

const two = (n: number) => String(n).padStart(2, "0");

/** Đếm ngược giờ, phút, giây tới until. */
export function Countdown({ until }: { until: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const left = Math.max(0, Math.floor((new Date(until).getTime() - now) / 1000));
  const [h, m, s] = [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60].map(two);
  return (
    <span className="countdown" role="timer" aria-label={`Còn ${h} giờ ${m} phút`}>
      <b>{h}</b>:<b>{m}</b>:<b>{s}</b>
    </span>
  );
}
