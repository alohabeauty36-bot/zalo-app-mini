// Mở Mini App trong trình duyệt, lấy dữ liệu từ máy chủ api_products chạy trên máy này. Mở bằng chay-local.bat, hoặc "npm run chay-local".
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";

const SAVED = ".env.may-chu.local"; // không đưa vào git
process.chdir(fileURLToPath(new URL(".", import.meta.url)));

/** Trả câu báo lỗi, hoặc '' khi gọi được phần Bán lẻ. */
async function check(url) {
  if (!/^https?:\/\/[^\s"]+$/.test(url)) return "Địa chỉ phải bắt đầu bằng http://, ví dụ http://127.0.0.1:8000";
  let res;
  try {
    res = await fetch(`${url}/v1/store`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(20000) });
  } catch {
    return 'Không gọi được máy chủ. Mở cửa sổ lệnh trong thư mục api_products, chạy "php artisan serve", để cửa sổ đó mở rồi thử lại.';
  }
  const json = await res.json().catch(() => null);
  if (res.ok && typeof json?.shipping_fee === "number") {
    console.log(`Đã nối được cửa hàng "${json.name}".`);
    return "";
  }
  if (json?.error?.code === "STORE_CLOSED") {
    console.log(`Đã nối được máy chủ, nhưng cửa hàng đang đóng nên chưa có sản phẩm.\nVào ${url}/quan-tri, Bán lẻ, Cài đặt cửa hàng, tích Mở cửa hàng rồi tải lại trang.`);
    return "";
  }
  if (json?.error?.message) return `Máy chủ báo: ${json.error.message}`;
  return `Địa chỉ này trả lời (mã ${res.status}) nhưng không phải máy chủ api_products, hoặc máy chủ đang lỗi. Mở ${url}/v1/store bằng trình duyệt để xem.`;
}

const old = existsSync(SAVED) ? readFileSync(SAVED, "utf8").trim() : "http://127.0.0.1:8000";
const rl = createInterface({ input: process.stdin, output: process.stdout });
let url;
for (;;) {
  const typed = (await rl.question(`Địa chỉ máy chủ api_products trên máy này, bấm Enter nếu đúng [${old}]: `)).trim();
  url = (typed || old).replace(/\/+$/, "").replace(/\/v1$/, "");
  const problem = await check(url);
  if (!problem) break;
  console.log(`  ${problem}`);
}
rl.close();
writeFileSync(SAVED, url);

const run = (command) => spawnSync(command, { shell: true, stdio: "inherit", env: { ...process.env, MAY_CHU: url } }).status === 0;
if (!existsSync("node_modules")) {
  console.log("\nĐang cài thư viện, chỉ lần đầu...");
  if (!run("npm ci --no-audit --no-fund")) {
    console.error("Không cài được thư viện. Kiểm tra mạng rồi chạy lại.");
    process.exit(1);
  }
}
console.log("\nĐang mở Mini App trong trình duyệt. Xem xong thì đóng cửa sổ này.");
run("npm start -- --open");
