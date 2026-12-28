import { ApiError } from "../services/api";

export const messageOf = (e: unknown) => (e instanceof ApiError ? e.message : "Zalo chưa phản hồi. Bạn thử lại nhé.");
export const isClosed = (e: unknown) => e instanceof ApiError && e.code === "STORE_CLOSED";
