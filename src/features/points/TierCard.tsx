import { Icon } from "../../components/Icon";
import type { Points } from "../../services/api";
import { money } from "../../utils/format";

/** Hạng của khách và còn mua bao nhiêu thì lên hạng sau. */
export function TierCard({ tier: { spent, current, levels } }: { tier: NonNullable<Points["tier"]> }) {
  const now = levels.find((l) => l.name === current);
  const next = levels.find((l) => l.from > spent);
  return (
    <div className="free-ship">
      <p>
        <Icon name="star" size={20} />
        {now ? `Hạng ${now.name}, mỗi đơn được thêm ${now.bonus}% điểm` : "Mua nhiều hơn, tích điểm nhanh hơn"}
      </p>
      {next && (
        <>
          <i>
            <i style={{ transform: `scaleX(${Math.min(spent / next.from, 1)})` }} />
          </i>
          <p>
            Mua thêm {money(next.from - spent)} để lên hạng {next.name}, mỗi đơn được thêm {next.bonus}% điểm
          </p>
        </>
      )}
    </div>
  );
}
