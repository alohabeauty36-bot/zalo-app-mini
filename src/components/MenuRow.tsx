import { Icon, type IconName } from "../icons";

/** Một dòng bấm được trong danh sách, ví dụ ở tab Tài khoản. */
export const MenuRow = ({ icon, name, about, onClick }: { icon: IconName; name: string; about: string; onClick: () => void }) => (
  <button type="button" className="menu-row" onClick={onClick}>
    <Icon name={icon} />
    <span>
      <b>{name}</b>
      <small>{about}</small>
    </span>
    <Icon name="right" size={18} />
  </button>
);
