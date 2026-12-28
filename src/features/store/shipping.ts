import type { Store } from "../../services/api";
import { money } from "../../utils/format";

/** Mọi khu vực giao đã xếp tỉnh thành, nên chọn tỉnh thành là biết phí. Không thì khách phải tự chọn khu vực. */
export const zonesByProvince = (store: Store) => (store.shipping_zones ?? []).every((z) => z.provinces?.length);

/** Tên khu vực giao của tỉnh thành, trống là nơi khác, undefined là khách chưa chọn tỉnh thành. */
export const zoneOf = (store: Store, province: string) => (province ? (store.shipping_zones?.find((z) => z.provinces?.includes(province))?.name ?? "") : undefined);

/** Phí giao để xem trước, cùng cách tính với máy chủ. goods: tiền hàng sau khi trừ voucher. */
export const shippingFee = (store: Store, goods: number, zone = "") =>
  store.free_ship_from && goods >= store.free_ship_from ? 0 : (store.shipping_zones?.find((z) => z.name === zone)?.fee ?? store.shipping_fee);

export const feeText = (fee: number) => (fee ? money(fee) : "Miễn phí");
