import { Icon } from "../../components/Icon";
import { Row } from "../../components/Row";
import { Screen } from "../../components/Screen";
import { callStore } from "../../services/zalo";
import { PolicyLinks } from "./PolicyLinks";
import { UPDATED } from "./policies";
import { useStore } from "./useStore";

/** Đơn vị bán hàng và danh sách chính sách. */
export function PolicyPage() {
  const phone = useStore().data?.phone;
  const { VITE_DON_VI, VITE_DIA_CHI, VITE_DAI_DIEN, VITE_MA_SO_THUE, VITE_EMAIL } = import.meta.env;
  return (
    <Screen title="Chính sách" back>
      <div className="stack">
        <div className="card prose-card">
          <h2>Đơn vị bán hàng</h2>
          <Row label="Tên">{VITE_DON_VI}</Row>
          {VITE_DAI_DIEN && <Row label="Người đại diện">{VITE_DAI_DIEN}</Row>}
          {VITE_MA_SO_THUE && <Row label="Mã số thuế">{VITE_MA_SO_THUE}</Row>}
          <Row label="Địa chỉ">{VITE_DIA_CHI}</Row>
          {VITE_EMAIL && <Row label="Email">{VITE_EMAIL}</Row>}
          {phone && (
            <button type="button" className="btn second" onClick={() => callStore(phone)}>
              <Icon name="call" size={20} /> Gọi cửa hàng {phone}
            </button>
          )}
        </div>
        <div className="card list">
          <PolicyLinks />
        </div>
        <p className="hint">Áp dụng từ {UPDATED}. Đơn đã đặt theo chính sách tại lúc đặt.</p>
      </div>
    </Screen>
  );
}
