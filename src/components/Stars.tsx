const PATH = "M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.2 1.2-6.5L2.5 9.5l6.6-.9z";

export const Star = ({ on, size = 14 }: { on: boolean; size?: number }) => (
  <svg className={`star${on ? " on" : ""}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d={PATH} />
  </svg>
);

/** Hàng 5 sao chỉ để xem. Điểm lẻ thì làm tròn. */
export const Stars = ({ value, size }: { value: number; size?: number }) => (
  <span className="stars" role="img" aria-label={`${value.toLocaleString("vi-VN")} trên 5 sao`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <Star key={n} on={n <= Math.round(value)} size={size} />
    ))}
  </span>
);
