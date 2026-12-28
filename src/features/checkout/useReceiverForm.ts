import { useEffect, useState } from "react";
import { cleanPhone, loadReceiver, validPhone, WRONG_PHONE } from "../../services/storage";
import { addressText, checkPlace, loadPlace } from "../address/address";

type Form = { name: string; phone: string; address: string; note: string };
export type ReceiverFormState = ReturnType<typeof useReceiverForm>;

/** Thông tin nhận hàng khách đang gõ. zaloName: tên Zalo, điền sẵn khi khách chưa gõ tên. */
export function useReceiverForm(zaloName: string) {
  const [form, setForm] = useState<Form>(() => {
    const { name, phone, address } = loadReceiver();
    return { name, phone, address, note: "" };
  });
  const [place, setPlace] = useState(loadPlace);
  const [keep, setKeep] = useState(true);
  const [fields, setFields] = useState<Record<string, string>>({}); // lỗi từng ô, tên ô giống máy chủ trả về
  useEffect(() => {
    if (!zaloName) return;
    setForm((f) => (f.name ? f : { ...f, name: zaloName.slice(0, 100) }));
    setFields((f) => ({ ...f, "receiver.name": "" }));
  }, [zaloName]);

  const input = (key: keyof Form, field: string, maxLength: number) => ({
    maxLength,
    value: form[key],
    error: fields[field],
    onChange: (e: { target: { value: string } }) => {
      setForm({ ...form, [key]: e.target.value });
      setFields({ ...fields, [field]: "" });
    },
  });

  /** Kiểm tra mọi ô và hiện lỗi ngay dưới ô sai. problem là lỗi đầu tiên, trống khi đã đủ. */
  const check = (needZone: boolean) => {
    const receiver = { name: form.name.trim(), phone: cleanPhone(form.phone), address: addressText(place) };
    const wrong: Record<string, string> = {};
    if (!receiver.name) wrong["receiver.name"] = "Điền tên người nhận hàng.";
    if (!validPhone(receiver.phone)) wrong["receiver.phone"] = WRONG_PHONE;
    Object.assign(wrong, checkPlace(place));
    if (needZone) wrong.zone = "Chọn khu vực giao hàng để tính phí giao.";
    setFields(wrong);
    return { receiver, problem: Object.values(wrong)[0] ?? "" };
  };

  return { form, input, place, setPlace, keep, setKeep, fields, setFields, check };
}
