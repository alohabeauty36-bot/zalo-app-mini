import { useLoad } from "../../hooks/useLoad";
import { loadStore } from "./loadStore";

/** Thông tin cửa hàng để hiện trên màn hình. Mở lại màn hình thì hiện ngay bản lần trước. */
export const useStore = () => useLoad(loadStore, [], "store");
