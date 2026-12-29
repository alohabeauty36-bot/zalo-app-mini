import { ApiError } from "../services/api";
import { isClosed, messageOf } from "../utils/errors";
import { Icon, type IconName } from "./Icon";

/** Báo cả màn hình: chưa có gì để hiện thì vẽ kệ trống, có icon (không tải được) thì vẽ biểu tượng đó. */
export function Notice({ icon, title, text, action, onAction }: { icon?: IconName; title: string; text: string; action?: string; onAction?: () => void }) {
  return (
    <div className="notice">
      {icon ? (
        <span className="notice-icon">
          <Icon name={icon} size={36} />
        </span>
      ) : (
        <div className="empty-shelf" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
      )}
      <h2>{title}</h2>
      <p>{text}</p>
      {action && (
        <button type="button" className="btn second" onClick={onAction}>
          {action}
        </button>
      )}
    </div>
  );
}

export function LoadError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const [icon, title]: [IconName, string] = isClosed(error) ? ["clock", "Cửa hàng tạm nghỉ"] : error instanceof ApiError && error.code === "OFFLINE" ? ["offline", "Mất kết nối"] : ["alert", "Chưa tải được"];
  return <Notice icon={icon} title={title} text={messageOf(error)} action="Thử lại" onAction={onRetry} />;
}

/** Lỗi của một phần nhỏ trong màn hình. */
export const PartError = ({ error, onRetry }: { error: unknown; onRetry: () => void }) => (
  <div className="part-error">
    <Icon name="alert" size={28} />
    <p>{messageOf(error)}</p>
    <button type="button" className="btn second" onClick={onRetry}>
      Thử lại
    </button>
  </div>
);
