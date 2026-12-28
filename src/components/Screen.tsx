import { useEffect, type ReactNode } from "react";
import { Page, useNavigate } from "zmp-ui";
import { Icon } from "../icons";
import { setStatusBarText } from "../services/zalo";

/**
 * Khung một màn hình: thanh tiêu đề dính trên đầu, nội dung cuộn, chân trang dính dưới.
 * head thay cho tiêu đề mặc định. green: đầu trang màu xanh, chữ trắng.
 */
export function Screen({ title, back, tabs = false, green = false, compact = false, head, footer, children }: {
  title: string; back?: boolean | (() => void); tabs?: boolean; green?: boolean; compact?: boolean; head?: ReactNode; footer?: ReactNode; children: ReactNode;
}) {
  const navigate = useNavigate();
  useEffect(() => {
    // Chữ trên thanh trạng thái của điện thoại phải đọc được trên nền đang hiện.
    setStatusBarText(green ? "white" : "black");
  }, [green]);
  // Mở thẳng bằng link thì chưa có trang trước để quay lại.
  const goBack = () => (typeof back === "function" ? back() : window.history.state?.idx ? navigate(-1) : navigate("/", { replace: true }));
  return (
    <Page className={`screen${tabs ? " with-tabs" : ""}${footer ? " with-footer" : ""}`}>
      <header className={`head${green ? " green" : ""}${compact ? " compact" : ""}`}>
        {head ?? (
          <div className="head-title">
            {back && (
              <button type="button" className="icon-btn" aria-label="Quay lại" onClick={goBack}>
                <Icon name="back" />
              </button>
            )}
            <h1>{title}</h1>
          </div>
        )}
      </header>
      {children}
      {footer && <div className="footer">{footer}</div>}
    </Page>
  );
}
