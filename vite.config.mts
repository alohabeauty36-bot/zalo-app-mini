import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv, type Plugin } from "vite";
import zaloMiniApp from "zmp-vite-plugin";

/** Có access token thử thì src dùng tools/zalo-thu.ts thay cho SDK. apply "serve" nên bản đóng gói luôn dùng SDK thật. */
const zaloThu = (): Plugin => {
  const file = fileURLToPath(new URL("tools/zalo-thu.ts", import.meta.url)).replace(/\\/g, "/");
  return {
    name: "zalo-thu",
    apply: "serve",
    enforce: "pre",
    resolveId: (id, importer) => (id === "zmp-sdk/apis" && importer?.replace(/\\/g, "/").includes("/src/") && !importer.includes("node_modules") ? file : null),
  };
};

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd());
  const missing = ["VITE_API_URL", "VITE_DON_VI", "VITE_DIA_CHI", "VITE_OA_ID"].filter((key) => !env[key]);
  if (command === "build" && missing.length) {
    throw new Error(`Thiếu ${missing.join(", ")}. Chạy "npm run tai-len" để điền, hoặc xem README.md.`);
  }
  return {
    base: "",
    plugins: [react(), zaloMiniApp(), env.VITE_ACCESS_TOKEN_THU && zaloThu()],
    // Trên máy tính gọi API qua proxy nên không cần CORS. Mặc định là máy chủ giả lập (npm run may-chu-gia).
    server: { proxy: { "/v1": { target: process.env.MAY_CHU ?? "http://127.0.0.1:8788", changeOrigin: true } } },
  };
});
