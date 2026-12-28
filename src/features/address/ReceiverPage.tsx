import { Field } from "../../components/Field";
import { Screen } from "../../components/Screen";
import { AddressFields } from "./AddressFields";
import { useReceiverPage } from "./useReceiverPage";

export function ReceiverPage() {
  const { input, place, setPlace, fields, setFields, oldAddress, save, clear } = useReceiverPage();
  return (
    <Screen title="Thông tin nhận hàng" back>
      <div className="stack">
        <div className="card">
          <p className="hint">Điền một lần, lần sau đặt hàng khỏi gõ lại. Thông tin này chỉ lưu trên điện thoại của bạn.</p>
          <Field label="Tên người nhận" autoComplete="name" {...input("name", 100)} />
          <Field label="Số điện thoại" type="tel" autoComplete="tel" error={fields.phone} {...input("phone", 15)} />
          <AddressFields value={place} errors={fields} old={oldAddress} onChange={setPlace} onErrors={setFields} />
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
