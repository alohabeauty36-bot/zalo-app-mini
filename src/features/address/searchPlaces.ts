import { PROVINCES, type Unit } from "./places";

/** Các tỉnh cũ đã nhập vào từng tỉnh thành, theo mã, để khách quen tên cũ vẫn tìm ra. */
const MERGED: Record<string, string> = {
  "08": "Hà Giang", "15": "Yên Bái", "19": "Bắc Kạn", "25": "Hòa Bình, Vĩnh Phúc", "24": "Bắc Giang",
  "33": "Thái Bình", "31": "Hải Dương", "37": "Hà Nam, Nam Định", "44": "Quảng Bình", "48": "Quảng Nam",
  "51": "Kon Tum", "52": "Bình Định", "56": "Ninh Thuận", "68": "Đắk Nông, Bình Thuận", "66": "Phú Yên",
  "79": "Bình Dương, Bà Rịa - Vũng Tàu", "75": "Bình Phước", "80": "Long An", "92": "Sóc Trăng, Hậu Giang",
  "86": "Bến Tre, Trà Vinh", "82": "Tiền Giang", "96": "Bạc Liêu", "91": "Kiên Giang",
};

/** Tên không kèm Tỉnh, Phường, Xã. */
export const bare = (name: string) => name.replace(/^(Thành phố|Tỉnh|Phường|Xã|Đặc khu) /, "");

/** Chữ thường, không dấu: khách gõ "da nang" vẫn ra Đà Nẵng. */
const words = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/đ/g, "d").replace(/[^a-z0-9]+/g, " ").trim();
const initials = (text: string) => words(text).split(" ").map((word) => word[0]).join("");

type Row = { code: string; name: string; old?: string; words: string; short: string };

/** Chuẩn bị danh sách để tìm. old: các tỉnh cũ đã nhập vào. */
export const placeRows = (units: Unit[] | typeof PROVINCES): Row[] =>
  units.map(([code, name]) => {
    const old = units === PROVINCES ? MERGED[code] : undefined;
    return { code, name, old, words: ` ${words(`${name} ${old ?? ""}`)}`, short: initials(bare(name)) };
  });

/** Tìm theo đầu từ hoặc chữ cái đầu ("hcm"). Chưa gõ gì thì trả cả danh sách. */
export const searchPlaces = (rows: Row[], query: string) => {
  const want = words(query).replace(/^tp /, "");
  return want ? rows.filter((r) => r.words.includes(` ${want}`) || r.short === want) : rows;
};
