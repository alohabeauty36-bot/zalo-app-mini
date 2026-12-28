import { useState } from "react";
import { Icon } from "../icons";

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
