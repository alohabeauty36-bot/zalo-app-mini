import type { Order } from "../../services/api";

export type OrderFilter = { id: string; name: string; statuses: Order["status"][] };

/** Các mục lọc đơn. id nằm trên đường dẫn: /don-hang?loc=dang-giao */
export const FILTERS: OrderFilter[] = [
  { id: "", name: "Tất cả", statuses: [] },
  { id: "cho-giao", name: "Chờ giao", statuses: ["new", "confirmed"] },
  { id: "dang-giao", name: "Đang giao", statuses: ["shipping"] },
  { id: "da-giao", name: "Đã giao", statuses: ["done"] },
  { id: "da-huy", name: "Đã hủy", statuses: ["canceled"] },
];
