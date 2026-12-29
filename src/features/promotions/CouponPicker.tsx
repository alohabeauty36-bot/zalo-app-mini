import { useState } from "react";
import { Field } from "../../components/Field";
import { Icon } from "../../components/Icon";
import { getCoupon, type Coupon } from "../../services/api";
import { messageOf } from "../../utils/errors";
import { useMember } from "../member/MemberProvider";
import { couponReason } from "./coupons";
import { CouponTicket } from "./CouponTicket";

/** Số mã hiện ngay, còn lại bấm Xem thêm. */
const SHOWN = 3;

type Props = {
  coupons: Coupon[];
  goods: number;
  /** Ưu đãi đơn đầu tiên khách được nếu không dùng mã. */
  first: number;
  chosen?: string;
  onChoose: (coupon: Coupon | null) => void;
  /** Khách gõ đúng một mã không có trong danh sách. */
  onFound: (coupon: Coupon) => void;
};

/** Chọn mã giảm giá cho đơn này, hoặc gõ mã được cửa hàng gửi riêng. */
export function CouponPicker({ coupons, goods, first, chosen, onChoose, onFound }: Props) {
  const { known } = useMember();
  const [all, setAll] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Mã đang chọn đứng đầu, rồi mã dùng được, giảm nhiều trước.
  const rank = (c: Coupon) => (c.code === chosen ? 0 : couponReason(c, goods, first) ? 2 : 1);
  const list = [...coupons].sort((a, b) => rank(a) - rank(b) || b.discount - a.discount);

  const apply = async () => {
    const typed = code.replace(/\s/g, "");
    if (!typed) return setError("Bạn gõ mã vào ô này trước nhé.");
    setBusy(true);
    try {
      onFound(await getCoupon(typed, known));
      setCode("");
      setError("");
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card">
      <h2>Mã giảm giá</h2>
      <p className="hint">Mỗi đơn dùng một mã, không dùng chung với quà đổi điểm và ưu đãi đơn đầu tiên.</p>
      {list.slice(0, all ? undefined : SHOWN).map((c) => {
        const reason = couponReason(c, goods, first);
        const on = c.code === chosen;
        return (
          <button key={c.code} type="button" className="ticket" aria-pressed={on} disabled={!!reason} onClick={() => onChoose(on ? null : c)}>
            <CouponTicket coupon={c} off={!!reason} note={reason} />
            {on && <Icon name="check" />}
          </button>
        );
      })}
      {!all && list.length > SHOWN && (
        <button type="button" className="link" onClick={() => setAll(true)}>
          Xem thêm {list.length - SHOWN} mã
        </button>
      )}
      <div className="code-row">
        <Field
          label="Có mã khác"
          placeholder="Gõ mã vào đây"
          value={code}
          error={error}
          maxLength={40}
          autoCapitalize="characters"
          autoComplete="off"
          onChange={(e) => {
            setCode(e.target.value);
            setError("");
          }}
        />
        <button type="button" className="btn second" disabled={busy} onClick={apply}>
          {busy ? "Đang xem" : "Áp dụng"}
        </button>
      </div>
    </div>
  );
}
