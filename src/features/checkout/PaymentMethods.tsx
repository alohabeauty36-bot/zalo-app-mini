import type { NewOrder } from "../../services/api";

type Method = NewOrder["method"];
const METHODS: { id: Method; name: string; about: string }[] = [
  { id: "cod", name: "Khi nhận hàng", about: "Trả tiền mặt cho người giao hàng" },
  { id: "bank", name: "Chuyển khoản", about: "Có mã QR sau khi đặt, cửa hàng kiểm tra rồi giao" },
];
const methods = METHODS.filter((m) => m.id === "cod" || import.meta.env.VITE_CHUYEN_KHOAN !== "0");

export const PaymentMethods = ({ value, onChange }: { value: Method; onChange: (method: Method) => void }) => (
  <div className="card">
    <h2>Trả tiền thế nào</h2>
    {methods.map((m) => (
      <label key={m.id} className="choice">
        <input type="radio" name="method" checked={value === m.id} onChange={() => onChange(m.id)} />
        <span>
          <b>{m.name}</b>
          <small>{m.about}</small>
        </span>
      </label>
    ))}
  </div>
);
