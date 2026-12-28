import { useCallback, useEffect, useLayoutEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { configAppView, openChat, openPhone, openShareSheet } from "zmp-sdk/apis";
import { Page, useNavigate, useSnackbar } from "zmp-ui";
import { ApiError, getProduct, getStore, type Order, type Points, type ProductCard, type ProductDetail, type Store } from "./api";
import { cartKey, useCart } from "./cart";
import { cardOf, pick } from "./catalog";
import { Icon, type IconName } from "./icons";
import { calm } from "./motion";

export const number = (value: number) => value.toLocaleString("vi-VN");
export const money = (value: number) => `${number(value)}đ`;
export const messageOf = (e: unknown) => (e instanceof ApiError ? e.message : "Zalo chưa phản hồi. Bạn thử lại nhé.");
export const isClosed = (e: unknown) => e instanceof ApiError && e.code === "STORE_CLOSED";

// Nội dung lần xem trước, chỉ giữ trong bộ nhớ tới khi đóng app.
const seen = new Map<string, unknown>();
export const keepSeen = (key: string, data: unknown) => void seen.set(key, data);

/**
 * Tải dữ liệu khi mở màn hình. reload giữ nội dung cũ trên màn hình cho tới khi có nội dung mới.
 * key: mở lại màn hình thì hiện ngay nội dung lần trước rồi thay bằng bản mới. Tải lỗi thì bỏ bản cũ để khách thấy lỗi.
 */
export function useLoad<T>(fetcher: () => Promise<T>, deps: unknown[] = [], key = "") {
  const [state, setState] = useState<{ data?: T; error?: unknown; loading: boolean }>(() => ({ data: seen.get(key) as T | undefined, loading: true }));
  const fresh = useRef(false);
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    let active = true;
    setState((s) => ({ ...s, error: undefined, loading: true }));
    fetcher().then(
      (data) => {
        if (key) keepSeen(key, data);
        if (!active) return;
        fresh.current = true;
        setState({ data, loading: false });
      },
      (error) => active && setState((s) => ({ data: fresh.current ? s.data : undefined, error, loading: false })),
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

type Line = { product_id: string; variant_id?: number; quantity: number };
export type CartLine = Line & { product: (ProductDetail & { variant_id?: number }) | null };

/** Bản mới nhất của sản phẩm, null là không còn bán. */
export const loadProduct = (id: string) =>
  getProduct(encodeURIComponent(id)).catch((e) => {
    if (e instanceof ApiError && e.code === "NOT_FOUND") return null;
    throw e;
  });

/** Giá mới nhất của từng món, đúng loại khách chọn. product trống là không còn bán. */
export const loadCart = async (items: Line[]): Promise<CartLine[]> => {
  const ids = [...new Set(items.map((i) => i.product_id))]; // hai loại của một sản phẩm chỉ hỏi một lần
  const found = new Map(await Promise.all(ids.map(async (id) => [id, await loadProduct(id)] as const)));
  return items.map((item) => {
    const product = found.get(item.product_id);
    return { ...item, product: product ? pick(product, item.variant_id) : null };
  });
};

/** Món để hiện trong lúc chờ loadCart: bản vừa hỏi, chưa có thì lấy ở trang chủ. undefined là chưa biết gì. */
export const productOf = (lines: CartLine[] | undefined, item: Line): ProductCard | null | undefined => {
  const line = lines?.find((l) => cartKey(l) === cartKey(item));
  if (line) return line.product;
  const card = cardOf(item.product_id);
  return card && pick(card, item.variant_id);
};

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
      const problem = left.length ? add(left.map(({ product_id, quantity, product }) => ({ product_id, variant_id: product?.variant_id, quantity }))) : "";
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

/** Mở bảng chia sẻ của Zalo. Người nhận bấm vào thì mở đúng món này trong Mini App. */
export function useShare() {
  const { openSnackbar } = useSnackbar();
  return async (p: ProductCard) => {
    // Zalo bắt buộc có ảnh: món chưa có ảnh thì dùng logo cửa hàng.
    const thumbnail = p.image || (await loadStore().then((s) => s.logo, () => "")) || "";
    const price = `${manyPrices(p) ? "Từ " : ""}${money(p.price)}${p.old_price ? `, giá gốc ${money(p.old_price)}` : ""}`;
    try {
      await openShareSheet({ type: "zmp_deep_link", data: { title: p.name.slice(0, 100), description: price, thumbnail, path: `/san-pham/${encodeURIComponent(p.id)}` } });
    } catch (e) {
      if ((e as { code?: number })?.code === -201) return; // khách tự đóng bảng chia sẻ
      openSnackbar({ type: "error", text: "Chưa mở được phần chia sẻ. Mở ứng dụng trong Zalo trên điện thoại, hoặc cập nhật Zalo rồi thử lại.", duration: 5000 });
    }
  };
}

export const callStore = (phone: string) => void openPhone({ phoneNumber: phone }).catch(() => {});

/**
 * Khung một màn hình: thanh tiêu đề dính trên đầu, nội dung cuộn, chân trang dính dưới.
 * head thay cho tiêu đề mặc định. green: đầu trang màu xanh, chữ trắng.
 */
export function Screen({ title, back, tabs = false, green = false, compact = false, head, footer, children }: {
  title: string; back?: boolean | (() => void); tabs?: boolean; green?: boolean; compact?: boolean; head?: ReactNode; footer?: ReactNode; children: ReactNode;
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

export const Loading = () => (
  <div className="loading" role="status">
    <i />
    Đang tải
  </div>
);

/** Khung xám giữ chỗ trong lúc tải danh sách, để nội dung thật thay vào không làm nhảy trang. */
export const Bones = ({ rows = 3 }: { rows?: number }) => (
  <div className="stack bones" role="status" aria-label="Đang tải">
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="card">
        <i />
        <span>
          <i />
          <i />
        </span>
      </div>
    ))}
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

// Ảnh đã tải thì lần sau hiện ngay, không mờ dần nữa.
const loaded = new Set<string>();

/**
 * Ảnh lấy từ Google Drive nên có lúc không tải được. Tải xong thì hiện dần.
 * id: mã sản phẩm, để ảnh phóng to khi mở sản phẩm. before: ảnh nhỏ đã có, hiện tạm trong lúc chờ ảnh lớn.
 */
export function Photo({ src, alt = "", id, before }: { src: string; alt?: string; id?: string; before?: string }) {
  const [broken, setBroken] = useState("");
  const [ready, setReady] = useState("");
  const done = () => {
    loaded.add(src);
    setReady(src);
  };
  return (
    <span className="photo" data-photo={id} style={before && before !== src && loaded.has(before) ? { backgroundImage: `url("${before}")` } : undefined}>
      {src && broken !== src ? <img src={src} alt={alt} loading="lazy" decoding="async" className={ready === src || loaded.has(src) ? "ready" : ""} onLoad={done} onError={() => setBroken(src)} /> : <Icon name="photo" size={28} />}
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
    track.current?.scrollTo({ left: i * step(), behavior: calm() ? "auto" : "smooth" });
  };
  return { track, index, onScroll, show };
}

/** Menu ngang. Nền của mục đang chọn trượt sang mục vừa bấm, mục đó cũng được kéo vào giữa. */
export function Chips({ items, value, onPick }: { items: { id: string; name: string }[]; value: string; onPick: (id: string) => void }) {
  const row = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLElement>(null);
  const placed = useRef(false);
  const names = items.map((i) => i.name).join();
  useLayoutEffect(() => {
    const on = row.current!.querySelector<HTMLElement>("[aria-pressed=true]");
    const mark = pill.current!;
    mark.hidden = !on;
    if (!on) return;
    const put = () => {
      mark.style.width = `${on.offsetWidth}px`;
      mark.style.transform = `translateX(${on.offsetLeft}px)`;
    };
    put();
    row.current!.scrollTo({ left: on.offsetLeft - (row.current!.clientWidth - on.offsetWidth) / 2, behavior: placed.current && !calm() ? "smooth" : "auto" });
    // Lần đầu đặt thẳng vào chỗ, các lần sau mới trượt.
    if (!placed.current) requestAnimationFrame(() => mark.classList.add("moves"));
    placed.current = true;
    const watch = new ResizeObserver(put); // font tải xong thì chữ đổi bề rộng
    watch.observe(on);
    return () => watch.disconnect();
  }, [value, names]);
  return (
    <div className="chips" ref={row}>
      <i ref={pill} />
      {items.map(({ id, name }) => (
        <button key={id} type="button" className="chip" aria-pressed={id === value} onClick={() => onPick(id)}>
          {name}
        </button>
      ))}
    </div>
  );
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

/** Các loại khác giá nhau thì giá ở danh sách là giá thấp nhất. */
const manyPrices = (p: ProductCard) => new Set(p.variants?.map((v) => v.price)).size > 1;

/** Giá bán, kèm giá gốc gạch ngang khi đang giảm. */
export const Price = ({ of: p }: { of: ProductCard }) => (
  <span className="price-now">
    {manyPrices(p) && <small>Từ</small>}
    <b className={`price${p.old_price ? " on-sale" : ""}`}>{money(p.price)}</b>
    {!!p.old_price && <s aria-label={`Giá gốc ${money(p.old_price)}`}>{money(p.old_price)}</s>}
  </span>
);

/** Mọi khu vực giao đã xếp tỉnh thành, nên chọn tỉnh thành là biết phí. Không thì khách phải tự chọn khu vực. */
export const zonesByProvince = (store: Store) => (store.shipping_zones ?? []).every((z) => z.provinces?.length);
/** Tên khu vực giao của tỉnh thành, trống là nơi khác, undefined là khách chưa chọn tỉnh thành. */
export const zoneOf = (store: Store, province: string) => (province ? (store.shipping_zones?.find((z) => z.provinces?.includes(province))?.name ?? "") : undefined);
/** Phí giao để xem trước, cùng cách tính với máy chủ. goods: tiền hàng sau khi trừ voucher. */
export const shippingFee = (store: Store, goods: number, zone = "") =>
  store.free_ship_from && goods >= store.free_ship_from ? 0 : (store.shipping_zones?.find((z) => z.name === zone)?.fee ?? store.shipping_fee);
/**
 * Ưu đãi đơn đầu tiên khách này còn dùng được, để giới thiệu và xem trước. Máy chủ mới là nơi quyết định khi đặt.
 * Đã quan tâm OA thì theo máy chủ; chưa đăng nhập thì coi là còn khi chưa đặt đơn nào trên máy này.
 */
export const firstOrder = (store: Store | undefined, { followed, known }: { followed: boolean; known: boolean }, points?: Points | null) =>
  (followed ? points?.first_order : !known) ? (store?.first_order ?? null) : null;
export const feeText = (fee: number) => (fee ? money(fee) : "Miễn phí");

export function Stepper({ value, max, onChange }: { value: number; max: number; onChange: (value: number) => void }) {
  return (
    <div className="stepper">
      <button type="button" aria-label="Bớt một" disabled={value <= 1} onClick={() => onChange(value - 1)}>
        <Icon name="minus" size={18} />
      </button>
      <span aria-live="polite">
        <b key={value}>{value}</b>
      </span>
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
