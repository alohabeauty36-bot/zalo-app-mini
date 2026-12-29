import type { Order } from "../../services/api";

export const STATUS: Record<Order["status"], string> = {
  new: "Chờ xác nhận", confirmed: "Đã xác nhận", shipping: "Đang giao", done: "Đã giao", canceled: "Đã hủy",
};

export const StatusText = ({ status }: { status: Order["status"] }) => <span className={`status status-${status}`}>{STATUS[status]}</span>;
export const isOver = (o: Order) => o.status === "done" || o.status === "canceled";
