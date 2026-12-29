import type { ReactNode } from "react";
import { useNavigate } from "zmp-ui";
import { LoadError, Notice } from "../../components/Notice";
import { isClosed, messageOf } from "../../utils/errors";
import type { useCatalog } from "../product/catalog";
import { ShopSkeleton } from "./ShopSkeleton";

/** Chỉ hiện children khi đã có hàng để bày. Cửa hàng nghỉ, đang tải, lỗi hoặc chưa có món thì hiện phần thay thế. */
export function CatalogGate({ catalog: { items, page, done, error, reload }, storeError, children }: { catalog: ReturnType<typeof useCatalog>; storeError: unknown; children: () => ReactNode }) {
  const navigate = useNavigate();
  const closed = [error, storeError].find(isClosed);
  if (closed) {
    return <Notice title="Cửa hàng tạm nghỉ" text={`${messageOf(closed)} Đơn đã đặt vẫn xem được.`} action="Xem đơn hàng" onAction={() => navigate("/don-hang")} />;
  }
  if (!page) return error ? <LoadError error={error} onRetry={reload} /> : <ShopSkeleton />;
  if (done && !items.length) return <Notice title="Kệ đang trống" text="Cửa hàng chưa bày sản phẩm nào. Bạn quay lại sau nhé." />;
  return <>{children()}</>;
}
