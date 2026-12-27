import { useState } from "react";
import { useNavigate, useSnackbar } from "zmp-ui";
import { cleanPhone, loadReceiver, saveReceiver, validPhone, WRONG_PHONE, type Receiver } from "../storage";
import { Field, Screen } from "../ui";

export function ReceiverPage() {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const [form, setForm] = useState(loadReceiver);
  const [error, setError] = useState("");

  const input = (key: keyof Receiver, maxLength: number) => ({
    maxLength,
    value: form[key],
    onChange: (e: { target: { value: string } }) => {
      setForm({ ...form, [key]: e.target.value });
      if (key === "phone") setError("");
    },
  });
  const save = () => {
    const phone = cleanPhone(form.phone);
    if (phone && !validPhone(phone)) {
      setError(WRONG_PHONE);
      return;
    }
    saveReceiver({ name: form.name.trim(), phone, address: form.address.trim() });
    openSnackbar({ type: "success", text: "Đã lưu thông tin nhận hàng" });
    navigate(-1);
  };
  const clear = () => {
    const empty = { name: "", phone: "", address: "" };
    setForm(empty);
    setError("");
    saveReceiver(empty);
    openSnackbar({ type: "success", text: "Đã xóa thông tin nhận hàng" });
  };

  return (
    <Screen title="Thông tin nhận hàng" back>
      <div className="stack">
        <div className="card">
          <p className="hint">Điền một lần, lần sau đặt hàng khỏi gõ lại. Thông tin này chỉ lưu trên điện thoại của bạn.</p>
          <Field label="Tên người nhận" autoComplete="name" {...input("name", 100)} />
          <Field label="Số điện thoại" type="tel" autoComplete="tel" error={error} {...input("phone", 15)} />
          <Field label="Địa chỉ" autoComplete="street-address" placeholder="Số nhà, đường, phường xã, tỉnh thành" {...input("address", 300)} />
        </div>
        <button type="button" className="btn" onClick={save}>
          Lưu thông tin
        </button>
        <button type="button" className="link" onClick={clear}>
          Xóa thông tin đã lưu
        </button>
      </div>
    </Screen>
  );
}
