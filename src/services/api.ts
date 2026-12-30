import { CheckoutSDK, getAccessToken } from "zmp-sdk/apis";

const API_URL: string = import.meta.env.VITE_API_URL; // ví dụ https://api.tenmien.vn/v1, không có dấu / ở cuối

/** Phần kèm theo lỗi khi đặt hàng. fields: lỗi từng ô. first_discount: ưu đãi đơn đầu tiên còn được giảm. */
export type ErrorExtra = { fields?: Record<string, string | string[]>; first_discount?: number };

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public extra: ErrorExtra = {}) {
    super(message);
  }
}

async function call<T>(method: "GET" | "POST", path: string, data?: unknown, token = ""): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (data !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  let res: Response;
  try {
    res = await fetch(API_URL + path, { method, headers, body: data === undefined ? undefined : JSON.stringify(data) });
  } catch {
    throw new ApiError(0, "OFFLINE", "Không nối được máy chủ. Kiểm tra mạng rồi thử lại.");
  }
  const json = await res.json().catch(() => null);
  if (res.ok && json) return json;
  const error: ErrorExtra & { code?: string; message?: string } = json?.error ?? {};
  const { code = `HTTP_${res.status}`, message = "Máy chủ đang lỗi. Thử lại sau ít phút.", ...extra } = error;
  throw new ApiError(res.status, code, message, extra);
}

// Phiên chỉ giữ trong bộ nhớ: đăng nhập bằng Zalo không hỏi khách nên mỗi lần mở app lấy phiên mới.
let session: Promise<string> | null = null;
const login = () =>
  (session ??= getAccessToken()
    .then((access_token) => call<{ token: string }>("POST", "/store/login", { access_token }))
    .then((r) => r.token)
    .catch((e) => {
      session = null;
      throw e;
    }));

async function callAsBuyer<T>(method: "GET" | "POST", path: string, data?: unknown): Promise<T> {
  try {
    return await call<T>(method, path, data, await login());
  } catch (e) {
    if (!(e instanceof ApiError) || e.code !== "TOKEN_INVALID") throw e;
    session = null; // phiên hết hạn: đăng nhập lại một lần
    return call<T>(method, path, data, await login());
  }
}

const callMaybe = <T>(known: boolean, path: string) => (known ? callAsBuyer<T>("GET", path) : call<T>("GET", path));

export const getStore = () => call<Store>("GET", "/store");
export const getProducts = (page = 1) => call<Page<ProductCard>>("GET", `/store/products?page=${page}`);
export const getProduct = (id: string) => call<ProductDetail>("GET", `/store/products/${id}`);
/** Máy chủ chưa có API này thì trả lỗi, trang chủ tự ẩn banner. */
export const getBanners = () => call<{ items: Banner[] }>("GET", "/store/banners");
/** Menu trang chủ, đúng thứ tự cửa hàng đặt. Máy chủ bản cũ chưa có API này thì trả lỗi. */
export const getCategories = () => call<{ items: Category[] }>("GET", "/store/categories");
/** Món bán nhiều nhất, còn hàng. Máy chủ bản cũ chưa có API này thì trả lỗi, trang chủ tự ẩn kệ. */
export const getBestSellers = () => call<{ items: ProductCard[] }>("GET", "/store/best-sellers");
/** Bài ở trang Tin tức, mới đăng nhất trước. topic: mã mục, trống là tất cả. Máy chủ bản cũ chưa có API này thì trả lỗi, app tự ẩn trang Tin tức. */
export const getArticles = (page = 1, topic = "") => call<Page<ArticleCard> & { topics: { id: string; name: string }[] }>("GET", `/store/articles?page=${page}${topic && `&topic=${topic}`}`);
export const getArticle = (id: string) => call<Article>("GET", `/store/articles/${id}`);
/** Đánh giá của một sản phẩm, mới nhất trước. stars: các mức sao cách nhau dấu phẩy, trống là tất cả. */
export const getReviews = (productId: string, page = 1, stars = "") =>
  call<Page<Review> & { summary: ReviewSummary }>("GET", `/store/products/${productId}/reviews?page=${page}${stars && `&stars=${stars}`}`);
/** Món khách đã nhận, chưa đánh giá đứng trước. Máy chủ bản cũ chưa có API này thì trả lỗi, app tự ẩn phần viết đánh giá. */
export const getMyReviews = () => callAsBuyer<{ items: MyReviewItem[] }>("GET", "/store/reviews");
/** Gửi lại cho cùng sản phẩm thì sửa đánh giá cũ. */
export const sendReview = (review: { product_id: string; stars: number; comment: string; hide_name: boolean }) => callAsBuyer<MyReview>("POST", "/store/reviews", review);
/** known: khách đã đăng nhập lần nào chưa. Có thì kèm mã tặng riêng, chưa thì chỉ có mã công khai, không đăng nhập. */
export const getCoupons = (known: boolean) => callMaybe<{ items: Coupon[] }>(known, "/store/coupons");
/** Mã khách gõ tay. Không dùng được thì báo lỗi COUPON_UNAVAILABLE. */
export const getCoupon = (code: string, known: boolean) => callMaybe<Coupon>(known, `/store/coupons/${encodeURIComponent(code)}`);
export const getReferral = () => callAsBuyer<Referral>("GET", "/store/referral");
/** Mã các đơn đã giao còn lượt quay. Chỉ gọi khi wheel của cửa hàng khác null. */
export const getSpins = () => callAsBuyer<{ orders: string[] }>("GET", "/store/wheel");
/** Quay cho một đơn, nhận về mã đã trúng. Gửi lại cho cùng đơn thì nhận đúng mã đó, không quay lần hai. */
export const spin = (code: string) => callAsBuyer<Coupon>("POST", `/store/orders/${code}/spin`);
/** Khách có đang đồng ý nhận tin ưu đãi qua Zalo không, null là chưa có đơn nào. Chỉ gọi khi offers của cửa hàng là true. */
export const getOffers = () => callAsBuyer<{ agreed: boolean | null }>("GET", "/store/offers");
export const setOffers = (agreed: boolean) => callAsBuyer<{ agreed: boolean | null }>("POST", "/store/offers", { agreed });
export const getPoints = () => callAsBuyer<Points>("GET", "/store/points");
/** status: các trạng thái cách nhau dấu phẩy, trống là mọi đơn. */
export const getOrders = (page = 1, status = "") =>
  callAsBuyer<Page<Order> & { counts?: Record<Order["status"], number> }>("GET", `/store/orders?page=${page}${status && `&status=${status}`}`);
export const getOrder = (code: string) => callAsBuyer<Order>("GET", `/store/orders/${code}`);

/** ref: mã ngẫu nhiên giữ tới khi đặt xong, mất mạng rồi bấm lại vẫn gửi mã cũ để không thành hai đơn. Trùng mã thì nhận về đơn cũ, có thể khác đơn vừa gửi. */
export const createOrder = (order: NewOrder) => callAsBuyer<Order>("POST", "/store/orders", order);

/** Hủy đơn còn chờ xác nhận. Gửi lại khi đơn đã hủy thì nhận lại đơn đó. Chỉ gọi khi can_cancel của đơn là true. */
export const cancelOrder = (code: string, reason: CancelReason) => callAsBuyer<Order>("POST", `/store/orders/${code}/cancel`, { reason });

/** Mở màn hình thanh toán của Zalo. Truyền nguyên phần checkout của máy chủ: sửa một ký tự là sai mac. */
export const pay = (checkout: Checkout) => CheckoutSDK.createOrder(checkout);

export type CancelReason = "change_items" | "change_address" | "mistake" | "not_needed";
export type Page<T> = { page: number; total_pages: number; items: T[] };
/**
 * logo: link ảnh, trống là chưa đặt. free_ship_from: tiền hàng được miễn phí giao, 0 là không có.
 * first_order: giảm cho đơn đầu tiên khi tiền hàng đạt min_goods, null là không có.
 * referral: điểm cho mỗi người khi giới thiệu bạn bè, đơn đầu của người bạn phải đạt min_goods, null là không có.
 * wheel: vòng quay trúng mã giảm giá, null là không mở. rate: phần trăm trúng, cộng lại bằng 100. days: số ngày dùng mã.
 * offers: máy chủ ghi được lựa chọn nhận tin ưu đãi của khách.
 * shipping_fee là phí cho nơi không có trong shipping_zones. provinces: mã các tỉnh thành của khu vực. Máy chủ bản cũ không có các trường có dấu ?.
 */
export type Store = { name: string; logo?: string; phone: string; shipping_fee: number; free_ship_from?: number; shipping_zones?: { name: string; fee: number; provinces?: string[] }[]; first_order?: { discount: number; min_goods: number } | null; referral?: { points: number; min_goods: number } | null; wheel?: { prizes: { discount: number; min_goods: number; rate: number }[]; days: number } | null; offers?: boolean };
export type Category = { id: number; name: string };
/** Một phân loại (combo) của sản phẩm, giá riêng từng loại. */
export type Variant = { id: number; name: string; price: number; old_price: number | null; sale_until: string | null; in_stock: boolean; left?: number | null };
/** product_line: tên danh mục, trống là chưa xếp. old_price: giá gốc khi đang giảm, null là không giảm. sale_until: lúc hết giảm, null là chưa định.
 * rating: điểm trung bình và số đánh giá, máy chủ bản cũ không có. variants: các loại để khách chọn, trống là bán một loại; khi đó price là giá loại rẻ nhất còn hàng. variant_name: tên nhóm, ví dụ Combo.
 * sold: số đã bán. left: số còn lại khi sắp hết, null là còn nhiều hoặc đã hết. Máy chủ bản cũ không có hai trường này. */
export type ProductCard = { id: string; name: string; image: string; price: number; old_price?: number | null; sale_until?: string | null; in_stock: boolean; product_line: string; variant_name?: string; variants?: Variant[]; rating?: { average: number; total: number }; sold?: number; left?: number | null };
export type ProductDetail = ProductCard & {
  description: string; images: string[];
  ingredients: string; pack_spec: string; weight: string; brand: string; origin: string;
  shelf_life: string; maker_name: string; maker_address: string; plants?: Plant[];
};
/** Bài mục Cỏ cây cửa hàng gắn vào sản phẩm, theo thứ tự cửa hàng chọn. id: mở bằng getArticle. name: tên cây, chưa điền thì là tiêu đề bài. Máy chủ bản cũ không có plants. */
export type Plant = { id: number; name: string; summary: string; image: string };
/** name: tên đã che, trống là khách ẩn tên. variant: loại đã mua. */
export type Review = { id: number; name: string; stars: number; comment: string; variant: string; created_at: string };
export type ReviewSummary = { average: number; total: number; stars: Record<1 | 2 | 3 | 4 | 5, number> };
/** hidden: cửa hàng đã ẩn vì vi phạm, hidden_reason là lý do. */
export type MyReview = Review & { hide_name: boolean; hidden: boolean; hidden_reason: string };
export type MyReviewItem = { product_id: string; name: string; image: string; variant: string; review: MyReview | null };
export type Banner = {
  id: number; image: string; alt: string;
  link: { type: "product" | "line" | "points" | "none"; value: string };
};
/** topic: herb cỏ cây, remedy bài thuốc dân gian, health sức khỏe; hiện topic_name. image: ảnh bìa, trống là không có. */
export type ArticleCard = { id: number; topic: string; topic_name: string; title: string; summary: string; image: string; published_at: string };
/** blocks: nội dung theo thứ tự. source: nguồn tham khảo, trống thì ẩn. */
export type Article = ArticleCard & { source: string; blocks: ArticleBlock[] };
export type ArticleBlock = { type: "heading" | "text"; text: string } | { type: "list"; items: string[] } | { type: "image"; image: string };
/** code: mã khách thấy. min_goods: tiền hàng tối thiểu. ends_at: lúc hết hạn, null là chưa định. mine: quà tặng riêng khách này. */
export type Coupon = { code: string; name: string; discount: number; min_goods: number; ends_at: string | null; mine: boolean };
/** code: mã giới thiệu, trống khi khách chưa nhận đơn nào. joined, waiting: số bạn đã mua xong, đang chờ giao. earned: điểm đã được cộng. */
export type Referral = { code: string; joined: number; waiting: number; earned: number };
/** first_order: tài khoản này còn được ưu đãi đơn đầu tiên.
 * tier: hạng thành viên, null là cửa hàng không bật. spent: tiền hàng đã mua. current: tên hạng, trống là chưa có. bonus: phần trăm điểm cộng thêm, levels xếp từ thấp lên. */
export type Points = {
  points: number; point_spend: number; first_order?: boolean;
  tier?: { spent: number; current: string; levels: { name: string; from: number; bonus: number }[] } | null;
  rewards: { id: number; name: string; points: number; discount: number; in_stock: boolean }[];
};
export type NewOrder = {
  ref: string;
  method: "cod" | "bank";
  items: { product_id: string; variant_id?: number; quantity: number }[];
  receiver: { name: string; phone: string; address: string };
  note: string;
  province?: string;
  zone?: string;
  reward_id?: number;
  first_discount?: number;
  /** Không gửi cùng reward_id. coupon_discount: số tiền giảm đang hiện cho khách. */
  coupon?: string;
  coupon_discount?: number;
  /** Mã của người giới thiệu. */
  referral?: string;
  /** Khách vừa tích đồng ý nhận tin ưu đãi. Không tích thì không gửi, máy chủ giữ lựa chọn cũ. */
  offers?: true;
};
export type Order = {
  code: string; created_at: string;
  status: "new" | "confirmed" | "shipping" | "done" | "canceled";
  method: "cod" | "bank";
  payment: "unpaid" | "paid" | "refunded";
  items: { product_id: string; variant_id?: number; name: string; image: string; price: number; quantity: number }[];
  shipping_fee: number; total: number;
  points: number; points_used: number; reward: { id: number; name: string; discount: number } | null;
  receiver: { name: string; phone: string; address: string }; note: string;
  /** coupon: mã giảm giá đã dùng, trống là không dùng. referral_points: phần điểm giới thiệu đã nằm trong points. thanks: mã tặng cho đơn sau, spin: còn lượt quay, hai trường này chỉ có ở getOrder. */
  coupon?: string; referral_points?: number; thanks?: Coupon | null; spin?: boolean;
  zone?: string; carrier?: string; tracking_code?: string; cancel_reason?: string;
  /** Khách tự hủy được. Máy chủ bản cũ không có trường này. */
  can_cancel?: boolean;
  checkout: Checkout | null;
  bank: { bank: string; account_no: string; account_name: string; content: string; qr: string } | null;
};
export type Checkout = { amount: number; desc: string; item: { id: string; quantity: number; amount: number }[]; extradata: string; method: string; mac: string };
