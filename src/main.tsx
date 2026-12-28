import { createRoot } from "react-dom/client";
import "zmp-ui/zaui.min.css";
import appConfig from "../app-config.json";
import { App } from "./app";
import "./fonts.css";
import "./app.css";

window.APP_CONFIG ??= appConfig;
// iPhone chỉ đổi kiểu nút lúc đang bấm khi trang có lắng nghe chạm.
document.addEventListener("touchstart", () => {}, { passive: true });
createRoot(document.getElementById("app")!).render(<App />);
