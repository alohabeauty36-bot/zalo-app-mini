import { loadReceiver, type Place } from "../../services/storage";
import data from "./dia-gioi.json";

/** Địa giới hai cấp từ 1/7/2025: tỉnh thành rồi tới xã phường, không còn quận huyện. Cập nhật bằng tools/cap-nhat-dia-gioi.mjs. */
export type Unit = [code: string, name: string];
export const PROVINCES = data.map(([code, name, wards]) => [code, name, wards] as [...Unit, wards: Unit[]]);

export const NO_PLACE: Place = { province: "", ward: "", street: "" };

/** Tên tỉnh thành, xã phường theo mã đã chọn. */
export const findPlace = ({ province, ward }: Place) => {
  const p = PROVINCES.find(([code]) => code === province);
  return { province: p, ward: p?.[2].find(([code]) => code === ward) };
};

/** Địa chỉ khách lưu lần trước. Xã phường đã đổi mã trong danh sách mới thì để khách chọn lại. */
export const loadPlace = (): Place => {
  const place = loadReceiver().place ?? NO_PLACE;
  const { province, ward } = findPlace(place);
  return { province: province?.[0] ?? "", ward: ward?.[0] ?? "", street: place.street.trim() };
};

/** Dòng địa chỉ gửi cho cửa hàng, trống khi khách chưa điền đủ. */
export const addressText = (place: Place) => {
  const { province, ward } = findPlace(place);
  const street = place.street.trim();
  return province && ward && street ? `${street}, ${ward[1]}, ${province[1]}` : "";
};

/** Lỗi từng ô, trống khi đã đủ. Ô số nhà dùng tên receiver.address để hiện cả lỗi máy chủ báo về địa chỉ. */
export const checkPlace = (place: Place) => {
  const { province, ward } = findPlace(place);
  const wrong: Record<string, string> = {};
  if (!province) wrong.province = "Chọn tỉnh, thành phố nhận hàng.";
  if (!ward) wrong.ward = "Chọn xã, phường nhận hàng.";
  if (!place.street.trim()) wrong["receiver.address"] = "Điền số nhà, tên đường để cửa hàng giao tới.";
  return wrong;
};
