import type { Store } from "../../services/api";
import { number } from "../../utils/format";

type Prize = NonNullable<Store["wheel"]>["prizes"][number];

const COLORS = ["#ffc93c", "#0b5d45", "#fff0c2", "#dc2626", "#e5efe9", "#17211c", "#fde9e8", "#56605a"];
const LIGHT_TEXT = [1, 3, 5, 7];
/** Ô nhỏ hơn số phần trăm này thì không đủ chỗ ghi chữ, khách xem ở bảng tỉ lệ. */
const LABEL_FROM = 8;

/** Góc giữa ô của từng giải, tính từ đỉnh theo chiều kim đồng hồ. Ô rộng đúng theo tỉ lệ trúng. */
export const middles = (prizes: Prize[]) => {
  let start = 0;
  return prizes.map((p) => {
    const size = p.rate * 3.6;
    start += size;
    return start - size / 2;
  });
};

/** Màu của giải, dùng chung cho vòng quay và bảng tỉ lệ. */
export const colorOf = (index: number) => COLORS[index % COLORS.length];

/** Vòng quay. angle: góc đã xoay. moving: đang quay. */
export function Wheel({ prizes, angle, moving }: { prizes: Prize[]; angle: number; moving: boolean }) {
  const at = middles(prizes);
  const slices = prizes.map((p, i) => `${colorOf(i)} ${at[i] - p.rate * 1.8}deg ${at[i] + p.rate * 1.8}deg`).join(", ");
  return (
    <div className="wheel" aria-hidden="true">
      <i className="wheel-pin" />
      <div className={`wheel-disc${moving ? " moving" : ""}`} style={{ background: `conic-gradient(${slices})`, transform: `rotate(${angle}deg)` }}>
        {prizes.map(
          (p, i) =>
            p.rate >= LABEL_FROM && (
              <span key={p.discount} className={LIGHT_TEXT.includes(i) ? "light" : ""} style={{ transform: `rotate(${at[i]}deg)` }}>
                {number(p.discount / 1000)}K
              </span>
            ),
        )}
      </div>
    </div>
  );
}
