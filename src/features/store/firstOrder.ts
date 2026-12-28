import type { Points, Store } from "../../services/api";

export type FirstOrder = NonNullable<Store["first_order"]>;

/**
 * Ưu đãi đơn đầu tiên khách này còn dùng được, để giới thiệu và xem trước. Máy chủ mới là nơi quyết định khi đặt.
 * Đã quan tâm OA thì theo máy chủ; chưa đăng nhập thì coi là còn khi chưa đặt đơn nào trên máy này.
 */
export const firstOrder = (store: Store | undefined, { followed, known }: { followed: boolean; known: boolean }, points?: Points | null): FirstOrder | null =>
  (followed ? points?.first_order : !known) ? (store?.first_order ?? null) : null;
