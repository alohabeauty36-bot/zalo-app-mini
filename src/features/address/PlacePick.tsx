import { Icon } from "../../components/Icon";

/** Ô địa chỉ bấm vào để mở bảng chọn. name trống là chưa chọn. */
export function PlacePick({ label, empty, name, error, onOpen }: { label: string; empty: string; name?: string; error?: string; onOpen: () => void }) {
  return (
    <div className={`field${error ? " wrong" : ""}`}>
      {label}
      <button type="button" className={`pick${name ? "" : " empty"}`} aria-label={`${label}: ${name ?? "chưa chọn"}`} aria-haspopup="dialog" onClick={onOpen}>
        {name ?? empty}
        <Icon name="down" size={18} />
      </button>
      {error && <span className="error">{error}</span>}
    </div>
  );
}
