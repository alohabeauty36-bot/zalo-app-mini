import { useSnackbar } from "zmp-ui";
import type { ProductCard } from "../../services/api";
import { isRefused, shareLink } from "../../services/zalo";
import { money } from "../../utils/format";
import { loadStore } from "../store/loadStore";
import { manyPrices } from "./Price";

/** Chia sẻ một món. Người nhận bấm vào thì mở đúng món này trong Mini App. */
export function useShare() {
  const { openSnackbar } = useSnackbar();
  return async (p: ProductCard) => {
    // Zalo bắt buộc có ảnh: món chưa có ảnh thì dùng logo cửa hàng.
    const thumbnail = p.image || (await loadStore().then((s) => s.logo, () => "")) || "";
    const price = `${manyPrices(p) ? "Từ " : ""}${money(p.price)}${p.old_price ? `, giá gốc ${money(p.old_price)}` : ""}`;
    try {
      await shareLink({ title: p.name.slice(0, 100), description: price, thumbnail, path: `/san-pham/${encodeURIComponent(p.id)}` });
    } catch (e) {
      if (isRefused(e)) return; // khách tự đóng bảng chia sẻ
      openSnackbar({ type: "error", text: "Chưa mở được phần chia sẻ. Mở ứng dụng trong Zalo trên điện thoại, hoặc cập nhật Zalo rồi thử lại.", duration: 5000 });
    }
  };
}
