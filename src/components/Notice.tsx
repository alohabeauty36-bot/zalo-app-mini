import { ApiError } from "../services/api";
import { isClosed, messageOf } from "../utils/errors";

/** Kệ trống: dùng khi màn hình chưa có gì để hiện hoặc không tải được. */
export function Notice({ title, text, action, onAction }: { title: string; text: string; action?: string; onAction?: () => void }) {
  return (
    <div className="notice">
      <div className="empty-shelf" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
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
  const title = isClosed(error) ? "Cửa hàng tạm nghỉ" : error instanceof ApiError && error.code === "OFFLINE" ? "Mất kết nối" : "Chưa tải được";
  return <Notice title={title} text={messageOf(error)} action="Thử lại" onAction={onRetry} />;
}

/** Lỗi của một phần nhỏ trong màn hình. */
export const PartError = ({ error, onRetry }: { error: unknown; onRetry: () => void }) => (
  <div className="part-error">
    <p>{messageOf(error)}</p>
    <button type="button" className="btn second" onClick={onRetry}>
      Thử lại
    </button>
  </div>
);
