import { useState } from "react";
import { useNavigate, useSnackbar } from "zmp-ui";
import { cleanPhone, loadReceiver, saveReceiver, validPhone, WRONG_PHONE } from "../../services/storage";
import { addressText, checkPlace, loadPlace, NO_PLACE } from "./places";

/** Thông tin nhận hàng lưu sẵn trên điện thoại: đọc, kiểm tra, lưu và xóa. */
export function useReceiverPage() {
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

  return { input, place, setPlace, fields, setFields, oldAddress: form.address, save, clear };
}
