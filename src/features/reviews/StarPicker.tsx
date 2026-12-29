import { Star } from "../../components/Stars";

const NAMES = ["", "Rất tệ", "Chưa hài lòng", "Tạm được", "Hài lòng", "Rất hài lòng"];

/** Khách bấm để chấm sao. 0 là chưa chấm. */
export const StarPicker = ({ value, onPick }: { value: number; onPick: (stars: number) => void }) => (
  <div className="star-picker">
    <h2>Bạn thấy sản phẩm thế nào?</h2>
    <div>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" aria-label={`${n} sao, ${NAMES[n].toLowerCase()}`} aria-pressed={n === value} onClick={() => onPick(n)}>
          <Star on={n <= value} size={38} />
        </button>
      ))}
    </div>
    <p aria-live="polite">{NAMES[value] || "Bấm vào sao để chấm"}</p>
  </div>
);
