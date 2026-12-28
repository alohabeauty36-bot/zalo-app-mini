import { useState } from "react";
import ownLogo from "../../logo.png";

/** Logo đặt ở trang quản trị. Chưa đặt hoặc không tải được thì dùng logo đi kèm; đang hỏi máy chủ thì để trống cho khỏi nháy. */
export function Logo({ src, waiting }: { src?: string; waiting: boolean }) {
  const [broken, setBroken] = useState("");
  return <span className="logo">{!waiting && <img src={src && broken !== src ? src : ownLogo} alt="" onError={() => src && setBroken(src)} />}</span>;
}
