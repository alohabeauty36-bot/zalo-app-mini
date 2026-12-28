import { Field } from "../../components/Field";
import type { Store } from "../../services/api";
import { AddressFields } from "../address/AddressFields";
import type { Totals } from "../store/previewTotals";
import { feeText } from "../store/shipping";
import type { ReceiverFormState } from "./useReceiverForm";
import { ZoneSelect } from "./ZoneSelect";

/** Giao tới đâu: tên, số điện thoại, địa chỉ, khu vực giao và ghi chú. */
export function ReceiverForm({ state, store, totals, onPickZone }: { state: ReceiverFormState; store: Store; totals: Totals; onPickZone: (zone: string) => void }) {
  const { form, input, place, setPlace, keep, setKeep, fields, setFields } = state;
  const { byProvince, zone, askZone, fee } = totals;
  const pickZone = (name: string) => {
    onPickZone(name);
    setFields({ ...fields, zone: "" });
  };
  return (
    <div className="card">
      <h2>Giao tới đâu</h2>
      <Field label="Tên người nhận" autoComplete="name" {...input("name", "receiver.name", 100)} />
      <Field label="Số điện thoại" type="tel" autoComplete="tel" help="Dùng để giao hàng và liên hệ về đơn" {...input("phone", "receiver.phone", 15)} />
      <AddressFields value={place} errors={fields} old={form.address} onChange={setPlace} onErrors={setFields} />
      {byProvince && !!store.shipping_zones?.length && !askZone && <p className="hint">Phí giao hàng tới nơi này: {feeText(fee)}</p>}
      {!byProvince && <ZoneSelect store={store} zone={zone} error={fields.zone} onPick={pickZone} />}
      <Field label="Ghi chú (không bắt buộc)" {...input("note", "note", 300)} />
      <label className="check">
        <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
        Lưu vào máy để lần sau khỏi gõ lại
      </label>
    </div>
  );
}
