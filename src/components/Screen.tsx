import { useEffect, type ReactNode } from "react";
import { Page, useNavigate } from "zmp-ui";
import { setStatusBarText } from "../services/zalo";
import { useScrolled } from "../hooks/useScrolled";
import { Icon } from "./Icon";

const SOLID_AT = 280;

/**
 * Khung một màn hình: thanh tiêu đề dính trên đầu, nội dung cuộn, chân trang dính dưới.
 * head thay cho tiêu đề mặc định. under: phần nằm dưới tiêu đề và dính theo, ví dụ thanh chọn mục. over: thanh tiêu đề trong suốt đè lên ảnh đầu trang, cuộn qua ảnh thì có nền trắng.
 */
export function Screen({ title, back, tabs = false, over = false, compact = false, head, under, footer, children }: {
  title: string; back?: boolean | (() => void); tabs?: boolean; over?: boolean; compact?: boolean; head?: ReactNode; under?: ReactNode; footer?: ReactNode; children: ReactNode;
}) {
  const navigate = useNavigate();
  const solid = useScrolled(SOLID_AT) || !over;
  useEffect(() => setStatusBarText("black"), []); // đầu trang luôn nền sáng
  // Mở thẳng bằng link thì chưa có trang trước để quay lại.
  const goBack = () => (typeof back === "function" ? back() : window.history.state?.idx ? navigate(-1) : navigate("/", { replace: true }));
  return (
    <Page className={`screen${tabs ? " with-tabs" : ""}${footer ? " with-footer" : ""}`}>
      <header className={`head${solid ? "" : " clear"}${over ? " over" : ""}${compact ? " compact" : ""}`}>
        {head ?? (
          <div className="head-title">
            {back && (
              <button type="button" className="icon-btn" aria-label="Quay lại" onClick={goBack}>
                <Icon name="back" />
              </button>
            )}
            <h1>{solid && title}</h1>
          </div>
        )}
        {under}
      </header>
      {children}
      {footer && <div className="footer">{footer}</div>}
    </Page>
  );
}
