// Máy chủ giả lập phần bán lẻ (docs/ZALO_MINI_APP.md) để xem Mini App trên máy tính. Dữ liệu nằm trong bộ nhớ.
import { createServer } from "node:http";

const PORT = Number(process.env.PORT ?? 8788);
// MAY_CHU_CU=1 để thử với máy chủ bản cũ: không có combo, tự hủy đơn, banner, danh mục, logo, lọc và đếm đơn, giá gốc, khu vực, miễn phí giao, vận đơn, ưu đãi đơn đầu, kệ bán chạy, đánh giá, số đã bán, mã giảm giá, giới thiệu, hạng thành viên, vòng quay, tin ưu đãi, tin tức, thảo mộc trong sản phẩm.
const OLD_SERVER = process.env.MAY_CHU_CU === "1";
const FEE = 25000, FREE_FROM = 300000, ZONES = [{ name: "Hà Nội", fee: 15000, provinces: ["01"] }, { name: "Miền Nam", fee: 40000, provinces: ["75", "79", "80", "82", "86", "91", "92", "96"] }];
// KHU_VUC_CU=1 để thử với khu vực chưa xếp tỉnh thành: khách phải tự chọn khu vực.
if (process.env.KHU_VUC_CU === "1") ZONES.forEach((z) => (z.provinces = undefined));
const REFERRAL = { points: 20, min_goods: 100000 };
const WHEEL = { prizes: [{ discount: 10000, min_goods: 100000, rate: 60 }, { discount: 20000, min_goods: 150000, rate: 25 }, { discount: 30000, min_goods: 200000, rate: 12 }, { discount: 100000, min_goods: 500000, rate: 3 }], days: 30 };
const LEVELS = [{ name: "Bạc", from: 300000, bonus: 20 }, { name: "Vàng", from: 3000000, bonus: 50 }];
// VONG_QUAY=1 mở vòng quay: mã trúng thay cho quà cảm ơn khi đơn đã giao.
const SPIN = process.env.VONG_QUAY === "1" && !OLD_SERVER;
const spins = () => (SPIN ? orders.filter((o) => o.status === "done" && !coupons.some((c) => c.order === o.code)).map((o) => o.code).reverse() : []);
// LIVE30 không có trong danh sách, khách phải gõ.
const inDays = (days) => new Date(Date.now() + days * 86400000).toISOString();
const coupons = [
  { code: "TET25", name: "Mừng Tết", discount: 25000, min_goods: 200000, ends_at: inDays(20), mine: false },
  { code: "LON60", name: "Mua nhiều giảm nhiều", discount: 60000, min_goods: 500000, ends_at: null, mine: false },
  { code: "LIVE30", name: "Quà livestream", discount: 30000, min_goods: 150000, ends_at: null, mine: false, hidden: true },
];
const couponApi = ({ hidden, order, ...c }) => c;
const usedCoupon = (code) => orders.some((o) => o.coupon === code && o.status !== "canceled");
const couponProblem = (c) => (!c ? "Không có mã này. Kiểm tra lại mã hoặc chọn mã khác." : usedCoupon(c.code) ? "Bạn đã dùng hết lượt của mã này. Bạn chọn mã khác nhé." : "");
const findCoupon = (code) => coupons.find((c) => c.code === String(code).replace(/\s/g, "").toUpperCase());
const FIRST = { discount: 20000, min_goods: 150000 };
const LINES = ["Trà", "Cà phê", "Bánh kẹo", ""]; // trống là chưa xếp danh mục
const product = (n) => ({
  id: `SP${n}`, name: `${LINES[n % 4] || "Quà"} mẫu số ${n} gói 500g`, image: n % 5 ? `http://127.0.0.1:${PORT}/anh/${n}.svg` : "",
  price: 45000 + n * 5000, ...(!OLD_SERVER && { old_price: n % 4 === 1 ? 60000 + n * 5000 : null, sale_until: n % 8 === 1 ? new Date(Date.now() + n * 0.7 * 86400000).toISOString() : null }), in_stock: n !== 3, product_line: LINES[n % 4],
  ...(!OLD_SERVER && { sold: n % 3 ? n * 13 : n, left: n === 2 ? 4 : null }), ...(!OLD_SERVER && combo(n)),
});
// SP1 và SP6 bán theo combo, loại 3 hộp của SP6 hết hàng. Giá bên ngoài là của loại rẻ nhất.
function combo(n) {
  if (n !== 1 && n !== 6) return { variant_name: "", variants: [] };
  const variants = [[1, 89000, 55000], [2, 178000, 99000], [3, 267000, 145000]].map(([boxes, full, price]) => ({ id: n * 10 + boxes, name: `${boxes} Hộp`, price, old_price: full, sale_until: null, in_stock: n === 1 || boxes < 3, left: n === 1 && boxes === 3 ? 2 : null }));
  return { price: 55000, old_price: 89000, sale_until: null, variant_name: "Combo", variants };
}
// SP1 có 23 đánh giá để thử tải thêm trang, SP2 có 2, còn lại chưa có.
const COMMENTS = ["Đóng gói chắc chắn, hàng nguyên vẹn, đúng như hình. Giao nhanh hơn mình nghĩ.", "Trà thơm dịu, nước vàng trong.\nCả nhà đều thích.", "", "Chất lượng tốt so với giá. Trừ một sao vì giao trễ một ngày."];
const reviews = [1, 2].flatMap((n) => Array.from({ length: n === 1 ? 23 : 2 }, (_, i) => ({ id: n * 100 + i, product_id: `SP${n}`, name: ["N***h", "T***g", "", "L***n"][i % 4], stars: [5, 5, 5, 4, 5, 3][i % 6], comment: COMMENTS[i % 4], variant: n === 1 ? `${(i % 3) + 1} Hộp` : "", created_at: new Date(Date.now() - i * 86400000).toISOString() })));
const reviewsOf = (id) => reviews.filter((r) => r.product_id === id);
const average = (list) => (list.length ? Math.round((list.reduce((sum, r) => sum + r.stars, 0) / list.length) * 10) / 10 : 0);
const rated = (p) => (OLD_SERVER ? p : { ...p, rating: { average: average(reviewsOf(p.id)), total: reviewsOf(p.id).length } });
const showReview = ({ product_id, mine, hide_name, ...r }) => r;
const showMine = (r) => ({ ...showReview(r), hide_name: r.hide_name, hidden: false, hidden_reason: "" });
const products = Array.from({ length: 27 }, (_, i) => product(i + 1));
const detail = (p) => ({
  ...p, description: `Mô tả của ${p.name}.\n\nPha với 200 ml nước nóng.${p.id === "SP4" ? "\n\nĐoạn mô tả dài để thử nút Xem thêm, cửa hàng hay viết nhiều dòng như thế này.".repeat(8) : ""}`, images: p.image ? [p.image, p.image] : [],
  ingredients: "Thành phần mẫu", pack_spec: "Gói 500g", weight: "500g", brand: "", origin: "Việt Nam", shelf_life: "12 tháng", maker_name: "Cơ sở Mẫu", maker_address: "",
});
const rewards = [
  { id: 1, name: "Voucher 20.000đ", points: 50, discount: 20000, in_stock: true },
  { id: 2, name: "Ly sứ", points: 80, discount: 0, in_stock: true },
  { id: 3, name: "Voucher 500.000đ", points: 100, discount: 500000, in_stock: true },
  { id: 4, name: "Bình giữ nhiệt", points: 900, discount: 0, in_stock: true },
];
const banners = [
  { id: 1, image: `http://127.0.0.1:${PORT}/banner/1.svg`, alt: "Kệ trà mới về", link: { type: "line", value: "Trà" } },
  { id: 2, image: `http://127.0.0.1:${PORT}/banner/2.svg`, alt: "Cà phê rang mộc", link: { type: "product", value: "SP1" } },
  { id: 3, image: `http://127.0.0.1:${PORT}/banner/3.svg`, alt: "Đổi điểm lấy quà", link: { type: "points", value: "" } },
];
const TOPICS = { herb: "Cỏ cây", remedy: "Bài thuốc dân gian", health: "Sức khỏe" };
// 24 bài để thử tải thêm trang. Bài 2 không có ảnh bìa.
const TITLES = ["Cây tía tô: đặc điểm và cách trồng trong chậu", "Nước gừng ấm trong sách thuốc dân gian", "Uống đủ nước mỗi ngày: bao nhiêu là vừa"];
const articles = Array.from({ length: 24 }, (_, i) => ({
  id: i + 1, topic: Object.keys(TOPICS)[i % 3], topic_name: Object.values(TOPICS)[i % 3], title: TITLES[i % 3] + (i > 2 ? ` (${i + 1})` : ""), summary: "Bài mẫu để xem thử giao diện, tóm tắt dài một hai câu như cửa hàng hay viết.",
  image: i === 1 ? "" : `http://127.0.0.1:${PORT}/anh/${i + 1}.svg`, published_at: new Date(Date.now() - i * 86400000).toISOString(), source: i % 3 ? "Sách mẫu, trang 12" : "",
  blocks: [{ type: "text", text: "Đoạn mở đầu của bài mẫu, nói về loại cây và nơi thường gặp.\nDòng thứ hai của cùng một đoạn." }, { type: "heading", text: "Đặc điểm" }, { type: "list", items: ["Lá có mùi thơm, mép răng cưa", "Ưa nắng nhẹ, đất ẩm"] },
    { type: "image", image: `http://127.0.0.1:${PORT}/banner/2.svg` }, { type: "heading", text: "Cách trồng" }, { type: "text", text: "Gieo hạt vào chậu, tưới mỗi sáng. Sau khoảng một tháng thì hái được lá." }],
}));
// SP1 có bốn loại, SP2 có một, món khác không có. Loại thứ hai không có ảnh bìa.
const PLANTS = ["Đinh lăng", "Lá sen", "Lạc tiên", "Tâm sen"];
const plantsOf = (p) => articles.filter((a) => a.topic === "herb").slice(0, { SP1: 4, SP2: 1 }[p.id] ?? 0).map((a, i) => ({ id: a.id, name: PLANTS[i], summary: a.summary, image: i === 1 ? "" : a.image }));
const orders = [];
let points = 120;

const fail = (status, code, message, extra = {}) => [status, { error: { code, message, ...extra } }];
const page = (list, n) => [200, { page: n, total_pages: Math.max(1, Math.ceil(list.length / 20)), items: list.slice((n - 1) * 20, n * 20) }];
const isFirst = () => !OLD_SERVER && !orders.some((o) => o.status !== "canceled");
const spent = () => orders.filter((o) => o.status === "done").reduce((sum, o) => sum + o.total - o.shipping_fee, 0);
const level = () => LEVELS.findLast((l) => spent() >= l.from);
const show = ({ ref, ...o }) => ({ ...o, ...(!OLD_SERVER && { can_cancel: o.status === "new" }) });
const REASONS = { change_items: "Muốn đổi combo hoặc số lượng", change_address: "Muốn đổi địa chỉ nhận", mistake: "Đặt nhầm", not_needed: "Không còn nhu cầu" };

let offers = false; // khách đồng ý nhận tin ưu đãi
function create(data) {
  const old = orders.find((o) => o.ref === data.ref);
  if (old) return [200, show(old)];
  if (!/^0\d{9}$/.test(data.receiver.phone)) return fail(422, "INVALID_INPUT", "Thông tin chưa đúng.", { fields: { "receiver.phone": ["Số điện thoại cần đủ 10 chữ số, bắt đầu bằng 0."] } });
  const items = data.items.map((i) => {
    const p = products.find((p) => p.id === i.product_id);
    const v = p?.variants?.find((v) => (i.variant_id ? v.id === i.variant_id : v.in_stock));
    return { ...p, ...(v && { price: v.price, in_stock: v.in_stock, name: `${p.name} (${v.name})`, variant_id: v.id }), ...i };
  });
  const gone = items.find((i) => !i.in_stock);
  if (gone) return fail(409, "OUT_OF_STOCK", `${gone.name} không còn đủ số lượng bạn chọn. Giảm số lượng hoặc bỏ khỏi giỏ.`, { product_id: gone.id });
  const goods = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const reward = rewards.find((r) => r.id === data.reward_id) ?? null;
  if (reward && (reward.points > points || reward.discount >= goods)) return fail(409, "REWARD_UNAVAILABLE", "Bạn chưa đủ điểm để đổi món này. Chọn món ít điểm hơn hoặc đặt hàng không đổi điểm.");
  const coupon = data.coupon ? findCoupon(data.coupon) : null;
  if (data.coupon && data.reward_id) return fail(422, "INVALID_INPUT", "Mỗi đơn chỉ dùng một mã giảm giá hoặc một quà đổi điểm. Bỏ bớt một thứ rồi đặt lại.");
  const problem = data.coupon && (couponProblem(coupon) || (goods < coupon.min_goods && "Mã này cần đơn lớn hơn. Mua thêm hoặc bỏ mã."));
  if (problem) return fail(409, "COUPON_UNAVAILABLE", problem);
  const invited = !OLD_SERVER && data.referral && !orders.some((o) => o.status !== "canceled") && goods >= REFERRAL.min_goods ? REFERRAL.points : 0;
  const first = !reward && !coupon && isFirst() && goods >= FIRST.min_goods ? FIRST.discount : 0;
  if ((data.first_discount ?? 0) > first) return fail(409, "FIRST_ORDER_CHANGED", "Đơn này không dùng được ưu đãi đơn đầu tiên, vì tài khoản Zalo này đã từng đặt hàng hoặc ưu đãi vừa thay đổi. Xem lại tổng tiền rồi bấm Đặt hàng lần nữa.", { first_discount: first });
  points -= reward?.points ?? 0;
  const code = `DH${orders.length + 1001}`;
  const paid = goods - (reward?.discount ?? coupon?.discount ?? first);
  const zone = ZONES.find((z) => z.provinces?.includes(data.province)) ?? ZONES.find((z) => !z.provinces && z.name === data.zone);
  const fee = OLD_SERVER ? FEE : paid >= FREE_FROM ? 0 : (zone?.fee ?? FEE);
  const total = paid + fee;
  const order = {
    ref: data.ref, code, created_at: new Date().toISOString(), status: "new", method: data.method, payment: "unpaid",
    items: items.map(({ product_id, variant_id, name, image, price, quantity }) => ({ product_id, variant_id, name, image, price, quantity })),
    shipping_fee: fee, total, ...(!OLD_SERVER && { zone: zone?.name ?? "", carrier: "", tracking_code: "", cancel_reason: "" }), points: Math.floor((Math.floor(paid / 10000) * (100 + (OLD_SERVER ? 0 : (level()?.bonus ?? 0)))) / 100) + invited, ...(!OLD_SERVER && { coupon: coupon?.code ?? "", referral_points: invited }), points_used: reward?.points ?? 0,
    reward: reward ? { id: reward.id, name: reward.name, discount: reward.discount } : coupon ? { id: 0, name: `Mã ${coupon.code}`, discount: coupon.discount } : (first ? { id: 0, name: "Ưu đãi đơn đầu tiên", discount: first } : null), receiver: data.receiver, note: data.note,
    checkout: { amount: total, desc: `Đơn hàng ${code}`, item: [], extradata: "{}", method: "{}", mac: "mau" },
    bank: data.method === "bank" ? { bank: "Vietcombank", account_no: "0123456789", account_name: "CUA HANG MAU", content: code, qr: `MA QR MAU ${code} ${total}` } : null,
  };
  orders.unshift(order);
  if (data.offers) offers = true;
  return [200, show(order)];
}

function listOrders(query) {
  const at = Number(query.get("page") ?? 1);
  if (OLD_SERVER) return page(orders.map(show), at);
  const want = (query.get("status") ?? "").split(",").filter(Boolean);
  const [status, json] = page(orders.filter((o) => !want.length || want.includes(o.status)).map(show), at);
  const counts = { new: 0, confirmed: 0, shipping: 0, done: 0, canceled: 0 };
  for (const o of orders) counts[o.status]++;
  return [status, { ...json, counts }];
}

/** Món trong các đơn đã giao, chưa đánh giá đứng trước. */
function myReviews() {
  const items = [...new Map(orders.filter((o) => o.status === "done").flatMap((o) => o.items).map((i) => [i.product_id, i])).values()];
  const list = items.map((i) => {
    const p = products.find((p) => p.id === i.product_id);
    const review = reviews.find((r) => r.mine && r.product_id === p.id);
    return { product_id: p.id, name: p.name, image: p.image, variant: p.variants.find((v) => v.id === i.variant_id)?.name ?? "", review: review ? showMine(review) : null };
  });
  return list.sort((a, b) => !!a.review - !!b.review);
}

function saveReview({ product_id, stars, comment, hide_name }) {
  const item = myReviews().find((i) => i.product_id === product_id);
  if (!item) return fail(403, "REVIEW_NOT_ALLOWED", "Bạn đánh giá được sau khi đã nhận món này. Đã nhận hàng rồi thì nhắn cửa hàng cập nhật đơn giúp bạn.");
  if (!(stars >= 1 && stars <= 5)) return fail(422, "INVALID_INPUT", "Chọn từ 1 đến 5 sao rồi gửi lại.");
  let review = reviews.find((r) => r.mine && r.product_id === product_id);
  if (!review) reviews.unshift((review = { id: Date.now(), product_id, mine: true, variant: item.variant, created_at: new Date().toISOString() }));
  Object.assign(review, { stars, comment: comment.trim(), hide_name, name: hide_name ? "" : "B***n" });
  return [200, showMine(review)];
}

function answer(method, path, query, data, token) {
  const id = decodeURIComponent(path.split("/").pop());
  if (path === "/v1/store") return [200, { name: "Cửa hàng Mẫu", ...(!OLD_SERVER && { logo: `http://127.0.0.1:${PORT}/anh/4.svg` }), phone: "0900000000", shipping_fee: FEE, ...(!OLD_SERVER && { free_ship_from: FREE_FROM, shipping_zones: ZONES, first_order: FIRST, referral: REFERRAL, wheel: SPIN ? WHEEL : null, offers: true }) }];
  if (path === "/v1/store/banners" && !OLD_SERVER) return [200, { items: banners }];
  if (path === "/v1/store/categories" && !OLD_SERVER) return [200, { items: ["Bánh kẹo", "Trà", "Cà phê"].map((name, i) => ({ id: i + 1, name })) }];
  if (path === "/v1/store/best-sellers" && !OLD_SERVER) return [200, { items: [7, 2, 12, 5].map((n) => rated(products[n - 1])) }];
  if (path === "/v1/store/products") return page(products.map(rated), Number(query.get("page") ?? 1));
  if (path.endsWith("/reviews") && path.startsWith("/v1/store/products/") && !OLD_SERVER) {
    const all = reviewsOf(decodeURIComponent(path.split("/")[4]));
    const want = (query.get("stars") ?? "").split(",").filter(Boolean).map(Number);
    const [status, json] = page(all.filter((r) => !want.length || want.includes(r.stars)).map(showReview), Number(query.get("page") ?? 1));
    return [status, { ...json, summary: { average: average(all), total: all.length, stars: Object.fromEntries([5, 4, 3, 2, 1].map((n) => [n, all.filter((r) => r.stars === n).length])) } }];
  }
  if (path.startsWith("/v1/store/products/")) {
    const found = products.find((p) => p.id === id);
    return found ? [200, { ...rated(detail(found)), ...(!OLD_SERVER && { plants: plantsOf(found) }) }] : fail(404, "NOT_FOUND", "Sản phẩm này không còn bán. Bạn xem sản phẩm khác nhé.");
  }
  if (path === "/v1/store/coupons" && !OLD_SERVER) return [200, { items: coupons.filter((c) => !c.hidden && !couponProblem(c) && (!c.mine || token)).map(couponApi) }];
  if (path.startsWith("/v1/store/coupons/") && !OLD_SERVER) {
    const problem = couponProblem(findCoupon(id));
    return problem ? fail(404, "COUPON_UNAVAILABLE", problem) : [200, couponApi(findCoupon(id))];
  }
  if (path === "/v1/store/articles" && !OLD_SERVER) {
    const topic = query.get("topic");
    const [status, json] = page(articles.filter((a) => !topic || a.topic === topic).map(({ blocks, source, ...a }) => a), Number(query.get("page") ?? 1));
    return [status, { ...json, topics: Object.entries(TOPICS).map(([id, name]) => ({ id, name })) }];
  }
  if (path.startsWith("/v1/store/articles/") && !OLD_SERVER) {
    const found = articles.find((a) => String(a.id) === id);
    return found ? [200, found] : fail(404, "NOT_FOUND", "Bài viết này không còn nữa. Bạn xem bài khác nhé.");
  }
  if (path === "/v1/store/login") return [200, { token: "phien-mau" }];
  if (token !== "Bearer phien-mau") return fail(401, "TOKEN_INVALID", "Phiên đã hết hạn.");
  if (path === "/v1/store/points") return [200, { points, point_spend: 10000, ...(!OLD_SERVER && { first_order: isFirst(), tier: { spent: spent(), current: level()?.name ?? "", levels: LEVELS } }), rewards }];
  if (path === "/v1/store/wheel" && !OLD_SERVER) return [200, { orders: spins() }];
  if (path === "/v1/store/offers" && !OLD_SERVER) {
    if (method === "POST") offers = data.agreed;
    return [200, { agreed: orders.length ? offers : null }];
  }
  const turn = method === "POST" && path.match(/^\/v1\/store\/orders\/([^/]+)\/spin$/)?.[1];
  if (turn) {
    if (spins().includes(turn)) {
      let n = Math.random() * 100;
      const prize = WHEEL.prizes.find((p) => (n -= p.rate) <= 0) ?? WHEEL.prizes[0];
      coupons.unshift({ code: `QUAY${turn.slice(2)}`, name: "Quà vòng quay", discount: prize.discount, min_goods: prize.min_goods, ends_at: inDays(WHEEL.days), mine: true, order: turn });
    }
    const won = coupons.find((c) => c.order === turn);
    return won ? [200, couponApi(won)] : fail(409, "WHEEL_UNAVAILABLE", "Đơn này không còn lượt quay. Mỗi đơn đã giao quay được một lượt, trong 14 ngày.");
  }
  if (path === "/v1/store/referral" && !OLD_SERVER) return [200, { code: orders.some((o) => o.status === "done") ? "BANBE234" : "", joined: 2, waiting: 1, earned: 40 }];
  if (path === "/v1/store/reviews" && !OLD_SERVER) return method === "POST" ? saveReview(data) : [200, { items: myReviews() }];
  if (path === "/v1/store/orders") return method === "POST" ? create(data) : listOrders(query);
  const cancel = !OLD_SERVER && method === "POST" && path.match(/^\/v1\/store\/orders\/([^/]+)\/cancel$/);
  const order = orders.find((o) => o.code === (cancel ? cancel[1] : id));
  if (cancel && order && order.status !== "canceled") {
    if (order.status !== "new") return fail(409, "ORDER_LOCKED", "Cửa hàng đã xác nhận đơn này nên bạn không tự hủy được nữa. Nhắn tin hoặc gọi cửa hàng để được hỗ trợ.");
    if (!REASONS[data?.reason]) return fail(422, "INVALID_INPUT", "Bạn chọn một lý do hủy đơn trong danh sách nhé.");
    points += order.points_used;
    Object.assign(order, { status: "canceled", cancel_reason: REASONS[data.reason], checkout: null, bank: null });
  }
  const thanks = coupons.find((c) => c.order === order?.code);
  return order ? [200, { ...show(order), ...(!OLD_SERVER && { thanks: thanks && !usedCoupon(thanks.code) ? couponApi(thanks) : null, spin: spins().includes(order.code) }) }] : fail(404, "NOT_FOUND", "Không tìm thấy đơn này trong tài khoản Zalo của bạn.");
}

createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname.startsWith("/anh/")) {
    const hue = (parseInt(url.pathname.slice(5), 10) * 47) % 360;
    res.writeHead(200, { "Content-Type": "image/svg+xml" });
    res.end(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="hsl(${hue} 30% 82%)"/><rect x="3" y="2" width="4" height="6" rx=".5" fill="hsl(${hue} 35% 40%)"/></svg>`);
    return;
  }
  if (url.pathname.startsWith("/banner/")) {
    const n = parseInt(url.pathname.slice(8), 10);
    res.writeHead(200, { "Content-Type": "image/svg+xml" });
    res.end(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 40"><rect width="90" height="40" fill="hsl(${n * 110} 35% 78%)"/><text x="8" y="23" font-size="8" font-family="sans-serif" fill="#17211c">Banner mẫu ${n}</text></svg>`);
    return;
  }
  // Đổi trạng thái đơn khi chạy thử, thay cho trang quản trị: /doi-trang-thai/DH1002/shipping
  const [, tool, orderCode, next] = url.pathname.split("/");
  if (tool === "doi-trang-thai") {
    const order = orders.find((o) => o.code === orderCode);
    if (order) Object.assign(order, { status: next, checkout: null }, next === "done" && { payment: "paid", bank: null }, !OLD_SERVER && next === "shipping" && { carrier: "Viettel Post", tracking_code: "VTP123456789" },
      !OLD_SERVER && next === "canceled" && { cancel_reason: "Khách đổi ý", bank: null });
    if (order && next === "done") {
      points += order.points;
      if (!OLD_SERVER && !SPIN) coupons.unshift({ code: `CAMON${order.code.slice(2)}`, name: "Quà cảm ơn mua lại", discount: 15000, min_goods: 100000, ends_at: inDays(30), mine: true, order: order.code });
    }
    res.end(order ? "Xong" : "Không có đơn này");
    return;
  }
  let body = "";
  for await (const chunk of req) body += chunk;
  const [status, json] = answer(req.method, url.pathname, url.searchParams, body ? JSON.parse(body) : null, req.headers.authorization);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(json));
}).listen(PORT, "127.0.0.1", () => console.log(`Máy chủ giả lập: http://127.0.0.1:${PORT}/v1`));
