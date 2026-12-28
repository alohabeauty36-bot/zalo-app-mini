import { useState } from "react";
import { useNavigate, useSnackbar } from "zmp-ui";
import { Field } from "../../components/Field";
import { Screen } from "../../components/Screen";
import { cleanPhone, loadReceiver, saveReceiver, validPhone, WRONG_PHONE } from "../../services/storage";
import { addressText, AddressFields, checkPlace, loadPlace, NO_PLACE } from "./address";

export function ReceiverPage() {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const [form, setForm] = useState(loadReceiver);
  const [place, setPlace] = useState(loadPlace);
  const [fields, setFields] = useState<Record<string, string>>({});

  const input = (key: "name" | "phone", maxLength: number) => ({
    maxLength,
    value: form[key],
    onChange: (e: { target: { value: string } }) => {
      setForm({ ...form, [key]: e.target.value });
      if (key === "phone") setFields({ ...fields, phone: "" });
    },
  });
  const save = () => {
    const phone = cleanPhone(form.phone);
    // Ô nào cũng bỏ trống được, nhưng địa chỉ đã điền thì phải đủ ba phần.
    const wrong = place.province || place.street.trim() ? checkPlace(place) : {};
    if (phone && !validPhone(phone)) wrong.phone = WRONG_PHONE;
    setFields(wrong);
    if (Object.keys(wrong).length) {
      openSnackbar({ type: "error", text: wrong.phone ?? Object.values(wrong)[0] });
      return;
    }
    const address = addressText(place);
    // Chưa chọn lại địa chỉ gõ tay của bản app cũ thì giữ nguyên để còn nhắc khách.
    saveReceiver({ name: form.name.trim(), phone, address: address || form.address, ...(address && { place }) });
    openSnackbar({ type: "success", text: "Đã lưu thông tin nhận hàng" });
    navigate(-1);
  };
  const clear = () => {
    const empty = { name: "", phone: "", address: "" };
    setForm(empty);
    setPlace(NO_PLACE);
    setFields({});
    saveReceiver(empty);
    openSnackbar({ type: "success", text: "Đã xóa thông tin nhận hàng" });
  };

  return (
    <Screen title="Thông tin nhận hàng" back>
      <div className="stack">
        <div className="card">
          <p className="hint">Điền một lần, lần sau đặt hàng khỏi gõ lại. Thông tin này chỉ lưu trên điện thoại của bạn.</p>
          <Field label="Tên người nhận" autoComplete="name" {...input("name", 100)} />
          <Field label="Số điện thoại" type="tel" autoComplete="tel" error={fields.phone} {...input("phone", 15)} />
          <AddressFields value={place} errors={fields} old={form.address} onChange={setPlace} onErrors={setFields} />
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
