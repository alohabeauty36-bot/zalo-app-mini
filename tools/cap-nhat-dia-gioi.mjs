// Tạo src/features/address/dia-gioi.json, danh sách tỉnh thành và xã phường để khách chọn khi điền địa chỉ. Chạy lại mỗi khi nhà nước đổi địa giới:
// 1. Tải json/vn_only_simplified_json_generated_data_vn_units.json ở https://github.com/ThangLeQuoc/vietnamese-provinces-database (MIT)
// 2. node tools/cap-nhat-dia-gioi.mjs <file vừa tải>
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const KINDS = /^(Thành phố|Tỉnh|Phường|Xã|Đặc khu) /;
const order = new Intl.Collator("vi", { numeric: true });
const TONES = { oà: "òa", oá: "óa", oả: "ỏa", oã: "õa", oạ: "ọa" };
/** [mã, tên đầy đủ], xếp theo tên không kể chữ Tỉnh, Phường đứng trước. */
const list = (units) =>
  units
    .map(({ Code, FullName }) => {
      const text = FullName.normalize("NFC").trim().replace(/o[àáảãạ](?!\p{L})/gu, (s) => TONES[s]); // Khánh Hoà thành Khánh Hòa
      const name = text[0].toUpperCase() + text.slice(1); // file gốc có vài dòng viết thường, như "xã Bắc Sơn"
      if (!/^\d+$/.test(Code) || !KINDS.test(name)) throw new Error(`Dòng lạ trong file: ${Code} ${name}`);
      return [Code, name];
    })
    .sort((a, b) => order.compare(a[1].replace(KINDS, ""), b[1].replace(KINDS, "")) || order.compare(a[1], b[1]));

const file = process.argv[2];
if (!file) throw new Error("Thiếu đường dẫn file. Xem hướng dẫn ở đầu file này.");
const units = JSON.parse(readFileSync(file, "utf8"));
const wards = new Map(units.map((p) => [p.Code, list(p.Wards)]));
const all = [...wards.values()].flat();
if (new Set(all.map(([code]) => code)).size !== all.length) throw new Error("File có mã xã phường bị trùng.");
const rows = list(units).map(([code, name]) => JSON.stringify([code, name, wards.get(code)]));
writeFileSync(fileURLToPath(new URL("../src/features/address/dia-gioi.json", import.meta.url)), `[\n${rows.join(",\n")}\n]\n`);
console.log(`Đã ghi ${rows.length} tỉnh thành, ${all.length} xã phường.`);
