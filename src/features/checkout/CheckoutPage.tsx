import { useEffect, useState } from "react";
import { useNavigate, useSnackbar } from "zmp-ui";
import { Field } from "../../components/Field";
import { Icon } from "../../components/Icon";
import { Bones, Loading } from "../../components/Loading";
import { Count } from "../../components/motion";
import { LoadError, PartError } from "../../components/Notice";
import { Row } from "../../components/Row";
import { Screen } from "../../components/Screen";
import { keepSeen, useLoad } from "../../hooks/useLoad";
import { ApiError, createOrder, getPoints, pay, type NewOrder, type Points } from "../../services/api";
import { cleanPhone, loadReceiver, saveReceiver, validPhone, WRONG_PHONE } from "../../services/storage";
import { messageOf } from "../../utils/errors";
import { money, number } from "../../utils/format";
import { addressText, AddressFields, checkPlace, loadPlace } from "../address/address";
import { loadCart } from "../cart/cartLines";
import { cartKey, useCart } from "../cart/CartProvider";
import { FollowButton, useMember } from "../member/MemberProvider";
import { rewardValue, Ticket } from "../points/Ticket";
import { firstOrder } from "../store/firstOrder";
import { loadStore } from "../store/loadStore";
import { feeText, shippingFee, zoneOf, zonesByProvince } from "../store/shipping";

const newRef = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");

// Giữ tới khi đặt xong: mất mạng, thoát ra rồi vào lại vẫn gửi mã cũ nên không thành hai đơn.
let ref = newRef();

const METHODS: { id: NewOrder["method"]; name: string; about: string }[] = [
  { id: "cod", name: "Khi nhận hàng", about: "Trả tiền mặt cho người giao hàng" },
  { id: "bank", name: "Chuyển khoản", about: "Có mã QR sau khi đặt, cửa hàng kiểm tra rồi giao" },
];
const methods = METHODS.filter((m) => m.id === "cod" || import.meta.env.VITE_CHUYEN_KHOAN !== "0");

export function CheckoutPage() {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const { items, clear } = useCart();
  const cart = useLoad(() => Promise.all([loadCart(items), loadStore()]));
  const { followed, known, name, markOrdered } = useMember();
  // Chưa quan tâm Zalo OA thì không hỏi điểm, vì hỏi điểm là đăng nhập.
  const points = useLoad<Points | null>(() => (followed ? getPoints() : Promise.resolve(null)), [followed], followed ? "points" : "");
  const [form, setForm] = useState(() => {
    const { name, phone, address } = loadReceiver();
    return { name, phone, address, note: "" };
  });
  const [place, setPlace] = useState(loadPlace);
  const [keep, setKeep] = useState(true);
  const [method, setMethod] = useState<NewOrder["method"]>("cod");
  const [picked, setPicked] = useState<string>(); // khu vực khách tự chọn: chưa chọn là undefined, Nơi khác là chuỗi trống
  const [rewardId, setRewardId] = useState<number>();
  const [allowed, setAllowed] = useState<number>(); // máy chủ báo số tiền giảm đúng cho đơn đầu tiên, 0 là không được giảm
  const [fields, setFields] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  useEffect(() => {
    if (!name) return;
    setForm((f) => (f.name ? f : { ...f, name: name.slice(0, 100) }));
    setFields((f) => ({ ...f, "receiver.name": "" }));
  }, [name]);

  if (!cart.data) {
    return (
      <Screen title="Đặt hàng" back>
        {cart.error ? <LoadError error={cart.error} onRetry={cart.reload} /> : <Bones />}
      </Screen>
    );
  }

  const [lines, store] = cart.data;
  const goods = lines.reduce((sum, l) => sum + (l.product?.price ?? 0) * l.quantity, 0);
  const reward = points.data?.rewards.find((r) => r.id === rewardId);
  const offer = firstOrder(store, { followed, known }, points.data);
  const first = reward ? 0 : (allowed ?? (offer && goods >= offer.min_goods ? offer.discount : 0));
  const paid = goods - (reward?.discount ?? first);
  const zones = store.shipping_zones ?? [];
  const auto = zonesByProvince(store);
  const zone = auto ? zoneOf(store, place.province) : picked;
  const fee = shippingFee(store, paid, zone);
  const askZone = zones.length > 0 && zone === undefined; // chưa chọn khu vực nên chưa biết phí
  const total = paid + (askZone ? 0 : fee);

  const input = (key: keyof typeof form, field: string, maxLength: number) => ({
    maxLength,
    value: form[key],
    error: fields[field],
    onChange: (e: { target: { value: string } }) => {
      setForm({ ...form, [key]: e.target.value });
      setFields({ ...fields, [field]: "" });
    },
  });

  const submit = async () => {
    const receiver = { name: form.name.trim(), phone: cleanPhone(form.phone), address: addressText(place) };
    const wrong: Record<string, string> = {};
    if (!receiver.name) wrong["receiver.name"] = "Điền tên người nhận hàng.";
    if (!validPhone(receiver.phone)) wrong["receiver.phone"] = WRONG_PHONE;
    Object.assign(wrong, checkPlace(place));
    if (!auto && askZone) wrong.zone = "Chọn khu vực giao hàng để tính phí giao.";
    setFields(wrong);
    if (Object.keys(wrong).length) {
      openSnackbar({ type: "error", text: Object.values(wrong)[0] });
      return;
    }
    setSending(true);
    try {
      const order = await createOrder({ ref, method, items, receiver, note: form.note.trim(), province: place.province, ...(!auto && zone && { zone }), ...(reward && { reward_id: reward.id }), ...(first && { first_discount: first }) });
      ref = newRef();
      keepSeen(`order:${order.code}`, order);
      markOrdered();
      clear();
      if (keep) saveReceiver({ ...receiver, place });
      navigate(`/don-hang/${order.code}`, { replace: true, state: { placed: true } });
      // Đóng hay lỗi màn hình thanh toán thì đơn vẫn còn, chi tiết đơn có nút Tiếp tục thanh toán.
      if (order.checkout) pay(order.checkout).catch(() => {});
    } catch (e) {
      setSending(false);
      openSnackbar({ type: "error", text: messageOf(e), duration: 5000 });
      const code = e instanceof ApiError ? e.code : "";
      if (code === "INVALID_INPUT") {
        const got = (e as ApiError).extra.fields ?? {};
        setFields(Object.fromEntries(Object.entries(got).map(([k, v]) => [k, String(Array.isArray(v) ? v[0] : v)])));
      } else if (code === "OUT_OF_STOCK") {
        navigate(-1);
      } else if (code === "FIRST_ORDER_CHANGED") {
        setAllowed(Number((e as ApiError).extra.first_discount) || 0);
      } else if (code === "REWARD_UNAVAILABLE") {
        setRewardId(undefined);
        points.reload();
      }
    }
  };

  return (
    <Screen
      title="Đặt hàng"
      back
      footer={
        <>
          <span className="sum">
            <small>{askZone && fee ? "Chưa gồm phí giao" : "Tổng cộng"}</small>
            <b>
              <Count value={total} format={money} />
            </b>
          </span>
          <button type="button" className="btn" disabled={sending} onClick={submit}>
            {sending ? "Đang gửi đơn" : "Đặt hàng"}
          </button>
        </>
      }
    >
      <div className="stack">
        <div className="card">
          <h2>Giao tới đâu</h2>
          <Field label="Tên người nhận" autoComplete="name" {...input("name", "receiver.name", 100)} />
          <Field label="Số điện thoại" type="tel" autoComplete="tel" help="Dùng để giao hàng và liên hệ về đơn" {...input("phone", "receiver.phone", 15)} />
          <AddressFields value={place} errors={fields} old={form.address} onChange={setPlace} onErrors={setFields} />
          {auto && zones.length > 0 && !askZone && <p className="hint">Phí giao hàng tới nơi này: {feeText(fee)}</p>}
          {!auto && (
            <label className={`field${fields.zone ? " wrong" : ""}`}>
              Khu vực giao hàng
              <select
                value={zone === undefined ? "?" : zone}
                aria-invalid={!!fields.zone}
                onChange={(e) => {
                  setPicked(e.target.value);
                  setFields({ ...fields, zone: "" });
                }}
              >
                <option value="?" disabled>
                  Chọn khu vực
                </option>
                {[...zones, { name: "", fee: store.shipping_fee }].map((z) => (
                  <option key={z.name} value={z.name}>
                    {z.name || "Nơi khác"}, {z.fee ? `phí ${money(z.fee)}` : "miễn phí giao"}
                  </option>
                ))}
              </select>
              {fields.zone && <span className="error">{fields.zone}</span>}
            </label>
          )}
          <Field label="Ghi chú (không bắt buộc)" {...input("note", "note", 300)} />
          <label className="check">
            <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
            Lưu vào máy để lần sau khỏi gõ lại
          </label>
        </div>

        <div className="card">
          <h2>Trả tiền thế nào</h2>
          {methods.map((m) => (
            <label key={m.id} className="choice">
              <input type="radio" name="method" checked={method === m.id} onChange={() => setMethod(m.id)} />
              <span>
                <b>{m.name}</b>
                <small>{m.about}</small>
              </span>
            </label>
          ))}
        </div>

        <div className="card">
          <h2>Đổi điểm cho đơn này</h2>
          {!followed ? (
            <>
              <p className="hint">Quan tâm Zalo OA để dùng điểm đổi quà và voucher. Không quan tâm vẫn đặt hàng được.</p>
              <FollowButton secondary />
            </>
          ) : points.data ? (
            <Rewards data={points.data} goods={goods} chosen={reward?.id} onChoose={setRewardId} />
          ) : points.error ? (
            <PartError error={points.error} onRetry={points.reload} />
          ) : (
            <Loading />
          )}
        </div>

        <div className="card">
          <h2>Đơn của bạn</h2>
          {lines.map((l) => (
            <Row key={cartKey(l)} className="dark" label={`${l.product?.name ?? "Sản phẩm không còn bán"} x ${l.quantity}`}>
              {l.product && money(l.product.price * l.quantity)}
            </Row>
          ))}
          {reward && (
            <Row className="gift" label={reward.name}>
              {rewardValue(reward.discount)}
            </Row>
          )}
          {first > 0 && (
            <Row className="gift" label="Ưu đãi đơn đầu tiên">
              {rewardValue(first)}
            </Row>
          )}
          <Row label={zone && fee ? `Phí giao hàng, ${zone}` : "Phí giao hàng"}>{askZone && fee ? `Chọn ${auto ? "tỉnh thành" : "khu vực"} để tính` : feeText(fee)}</Row>
        </div>
        <button type="button" className="link" onClick={() => navigate("/chinh-sach")}>
          Xem chính sách bán hàng và bảo mật
        </button>
      </div>
    </Screen>
  );
}

function Rewards({ data, goods, chosen, onChoose }: { data: Points; goods: number; chosen?: number; onChoose: (id?: number) => void }) {
  if (!data.rewards.length) return <p className="hint">Bạn có {number(data.points)} điểm. Cửa hàng chưa có quà để đổi.</p>;
  return (
    <>
      <p className="hint">Bạn có {number(data.points)} điểm. Mỗi đơn đổi một món, bấm lần nữa để bỏ chọn.</p>
      {data.rewards.map((r) => {
        const missing = r.points - data.points;
        const reason = !r.in_stock ? "Đã hết" : missing > 0 ? `Còn thiếu ${number(missing)} điểm` : r.discount >= goods ? "Cần mua thêm hàng" : "";
        const on = r.id === chosen;
        return (
          <button key={r.id} type="button" className="ticket" aria-pressed={on} disabled={!!reason} onClick={() => onChoose(on ? undefined : r.id)}>
            <Ticket reward={r} off={!!reason} note={reason || (r.discount ? "Giảm thẳng vào tiền hàng" : "Quà gửi kèm đơn")} />
            {on && <Icon name="check" />}
          </button>
        );
      })}
    </>
  );
}
