import { useCallback, useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { configAppView, openChat, openPhone } from "zmp-sdk/apis";
import { Page, useNavigate, useSnackbar } from "zmp-ui";
import { ApiError, getProduct, getStore, type Order, type Points, type ProductCard, type ProductDetail, type Store } from "./api";
import { useCart } from "./cart";
import { Icon, type IconName } from "./icons";

export const number = (value: number) => value.toLocaleString("vi-VN");
export const money = (value: number) => `${number(value)}đ`;
export const messageOf = (e: unknown) => (e instanceof ApiError ? e.message : "Zalo chưa phản hồi. Bạn thử lại nhé.");
export const isClosed = (e: unknown) => e instanceof ApiError && e.code === "STORE_CLOSED";

/** Tải dữ liệu khi mở màn hình. reload giữ nội dung cũ trên màn hình cho tới khi có nội dung mới. */
export function useLoad<T>(fetcher: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<{ data?: T; error?: unknown; loading: boolean }>({ loading: true });
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    let active = true;
    setState((s) => ({ ...s, error: undefined, loading: true }));
    fetcher().then(
      (data) => active && setState({ data, loading: false }),
      (error) => active && setState((s) => ({ ...s, error, loading: false })),
    );
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, turn]);
  return { ...state, reload: useCallback(() => setTurn((n) => n + 1), []) };
}

/** Thông tin cửa hàng dùng ở nhiều màn hình, chỉ hỏi máy chủ một lần. Lỗi thì lần sau hỏi lại. */
let store: Promise<Store> | null = null;
export const loadStore = () =>
  (store ??= getStore().catch((e) => {
    store = null;
    throw e;
  }));

export type CartLine = { product_id: string; quantity: number; product: ProductDetail | null };

/** Giá mới nhất của từng món. product trống là sản phẩm không còn bán. */
export const loadCart = (items: { product_id: string; quantity: number }[]): Promise<CartLine[]> =>
  Promise.all(
    items.map(async (item) => ({
      ...item,
      product: await getProduct(encodeURIComponent(item.product_id)).catch((e) => {
        if (e instanceof ApiError && e.code === "NOT_FOUND") return null;
        throw e;
      }),
    })),
  );

/** Mua lại: bỏ các món còn hàng của đơn cũ vào giỏ, theo giá đang bán. */
export function useReorder() {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const { add } = useCart();
  const [busy, setBusy] = useState(false);
  const reorder = async (order: Order) => {
    setBusy(true);
    try {
      const lines = await loadCart(order.items);
      const left = lines.filter((l) => l.product?.in_stock);
      const problem = left.length ? add(left.map(({ product_id, quantity }) => ({ product_id, quantity }))) : "";
      if (left.length < lines.length || problem) {
        const text = problem || (left.length ? "Có món đã hết hàng nên chưa thêm vào giỏ." : "Các món trong đơn này đang hết hàng. Bạn xem món khác nhé.");
        openSnackbar({ type: "warning", text, duration: 5000 });
      }
      if (left.length) navigate("/gio-hang", { animate: false });
    } catch (e) {
      openSnackbar({ type: "error", text: messageOf(e), duration: 5000 });
    } finally {
      setBusy(false);
    }
  };
  return { reorder, busy };
}

/** Mở khung chat với Zalo OA, tin soạn sẵn. Khách tự bấm gửi. */
export function useChat() {
  const { openSnackbar } = useSnackbar();
  return (message = "") =>
    openChat({ type: "oa", id: import.meta.env.VITE_OA_ID, ...(message && { message }) }).catch(() =>
      openSnackbar({ type: "error", text: "Chưa mở được khung chat. Mở ứng dụng trong Zalo trên điện thoại, hoặc gọi cho cửa hàng.", duration: 5000 }),
    );
}

export const callStore = (phone: string) => void openPhone({ phoneNumber: phone }).catch(() => {});

/**
 * Khung một màn hình: thanh tiêu đề dính trên đầu, nội dung cuộn, chân trang dính dưới.
 * head thay cho tiêu đề mặc định. green: đầu trang màu xanh, chữ trắng.
 */
export function Screen({ title, back, tabs = false, green = false, head, footer, children }: {
  title: string; back?: boolean | (() => void); tabs?: boolean; green?: boolean; head?: ReactNode; footer?: ReactNode; children: ReactNode;
}) {
  const navigate = useNavigate();
  useEffect(() => {
    // Chữ trên thanh trạng thái của điện thoại phải đọc được trên nền đang hiện. Zalo cũ không có thì bỏ qua.
    configAppView({ headerTextColor: green ? "white" : "black" }).catch(() => {});
  }, [green]);
  // Mở thẳng bằng link thì chưa có trang trước để quay lại.
  const goBack = () => (typeof back === "function" ? back() : window.history.state?.idx ? navigate(-1) : navigate("/", { replace: true }));
  return (
    <Page className={`screen${tabs ? " with-tabs" : ""}${footer ? " with-footer" : ""}`}>
      <header className={`head${green ? " green" : ""}`}>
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

export const Loading = () => (
  <div className="loading" role="status">
    <i />
    Đang tải
  </div>
);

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

/** Ảnh lấy từ Google Drive nên có lúc không tải được. */
export function Photo({ src, alt = "" }: { src: string; alt?: string }) {
  const [broken, setBroken] = useState("");
  return (
    <span className="photo">
      {src && broken !== src ? <img src={src} alt={alt} loading="lazy" onError={() => setBroken(src)} /> : <Icon name="photo" size={28} />}
    </span>
  );
}

/** Dải trượt ngang bắt từng tấm. index là tấm đang xem. */
export function useSlides() {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const step = () => {
    const [a, b] = track.current?.children ?? [];
    return a && b ? (b as HTMLElement).offsetLeft - (a as HTMLElement).offsetLeft : 0;
  };
  const onScroll = () => step() && setIndex(Math.round(track.current!.scrollLeft / step()));
  const show = (i: number) => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.current?.scrollTo({ left: i * step(), behavior: calm ? "auto" : "smooth" });
  };
  return { track, index, onScroll, show };
}

export const Row = ({ label, children, className = "" }: { label: ReactNode; children: ReactNode; className?: string }) => (
  <div className={`row ${className}`}>
    <span>{label}</span>
    <span>{children}</span>
  </div>
);

/** Ô nhập có nhãn, dòng nhắc và lỗi ngay bên dưới. */
export function Field({ label, error, help, ...input }: { label: string; error?: string; help?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`field${error ? " wrong" : ""}`}>
      {label}
      <input {...input} aria-invalid={!!error} />
      {error ? <span className="error">{error}</span> : help && <span className="hint">{help}</span>}
    </label>
  );
}

/** Giá bán, kèm giá gốc gạch ngang khi đang giảm. */
export const Price = ({ of: p }: { of: ProductCard }) => (
  <span className="price-now">
    <b className="price">{money(p.price)}</b>
    {!!p.old_price && <s aria-label={`Giá gốc ${money(p.old_price)}`}>{money(p.old_price)}</s>}
  </span>
);

/** Phí giao để xem trước, cùng cách tính với máy chủ. goods: tiền hàng sau khi trừ voucher. */
export const shippingFee = (store: Store, goods: number, zone = "") =>
  store.free_ship_from && goods >= store.free_ship_from ? 0 : (store.shipping_zones?.find((z) => z.name === zone)?.fee ?? store.shipping_fee);
export const feeText = (fee: number) => (fee ? money(fee) : "Miễn phí");

export function Stepper({ value, max, onChange }: { value: number; max: number; onChange: (value: number) => void }) {
  return (
    <div className="stepper">
      <button type="button" aria-label="Bớt một" disabled={value <= 1} onClick={() => onChange(value - 1)}>
        <Icon name="minus" size={18} />
      </button>
      <span aria-live="polite">{value}</span>
      <button type="button" aria-label="Thêm một" disabled={value >= max} onClick={() => onChange(value + 1)}>
        <Icon name="plus" size={18} />
      </button>
    </div>
  );
}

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

type Reward = Points["rewards"][number];
/** Vé quà hoặc voucher, cuống vé ghi số điểm. off: chưa đổi được. */
export const Ticket = ({ reward, note, off }: { reward: Reward; note: string; off: boolean }) => (
  <>
    <span className={`stub${off ? " off" : ""}`}>
      <b>{number(reward.points)}</b>
      điểm
    </span>
    <span className="ticket-body">
      <b>{reward.name}</b>
      <small>{note}</small>
    </span>
  </>
);
export const rewardValue = (discount: number) => (discount ? `-${money(discount)}` : "Quà tặng");

export const STATUS: Record<Order["status"], string> = {
  new: "Chờ xác nhận", confirmed: "Đã xác nhận", shipping: "Đang giao", done: "Đã giao", canceled: "Đã hủy",
};
export const StatusTag = ({ status }: { status: Order["status"] }) => <span className={`tag tag-${status}`}>{STATUS[status]}</span>;
export const isOver = (o: Order) => o.status === "done" || o.status === "canceled";
