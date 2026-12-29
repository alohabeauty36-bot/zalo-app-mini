import { Star, Stars } from "../../components/Stars";
import type { ReviewSummary as Summary } from "../../services/api";
import { number } from "../../utils/format";

/** Điểm trung bình và số đánh giá từng mức sao. */
export const ReviewSummary = ({ summary: s }: { summary: Summary }) => (
  <div className="review-summary">
    <div>
      <strong>{s.average.toLocaleString("vi-VN", { minimumFractionDigits: 1 })}</strong>
      <Stars value={s.average} size={16} />
      <small>{number(s.total)} đánh giá</small>
    </div>
    <ul>
      {([5, 4, 3, 2, 1] as const).map((n) => (
        <li key={n} aria-label={`${n} sao: ${s.stars[n]} đánh giá`}>
          {n} <Star on size={12} />
          <i>
            <i style={{ transform: `scaleX(${s.total ? s.stars[n] / s.total : 0})` }} />
          </i>
          <span>{number(s.stars[n])}</span>
        </li>
      ))}
    </ul>
  </div>
);
