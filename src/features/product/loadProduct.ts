import { ApiError, getProduct } from "../../services/api";

/** Bản mới nhất của sản phẩm, null là không còn bán. */
export const loadProduct = (id: string) =>
  getProduct(encodeURIComponent(id)).catch((e) => {
    if (e instanceof ApiError && e.code === "NOT_FOUND") return null;
    throw e;
  });
