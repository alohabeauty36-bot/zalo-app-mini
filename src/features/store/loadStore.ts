import { getStore, type Store } from "../../services/api";

/** Thông tin cửa hàng dùng ở nhiều màn hình, chỉ hỏi máy chủ một lần. Lỗi thì lần sau hỏi lại. */
let store: Promise<Store> | null = null;

export const loadStore = () =>
  (store ??= getStore().catch((e) => {
    store = null;
    throw e;
  }));
