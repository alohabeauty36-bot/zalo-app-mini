import { useLocation, useNavigate } from "zmp-ui";
import { Field } from "../../components/Field";
import type { Place } from "../../services/storage";
import { PlacePick } from "./PlacePick";
import { findPlace, PROVINCES } from "./places";
import { PlaceSheet } from "./PlaceSheet";
import { bare } from "./searchPlaces";

type Level = "province" | "ward";

/** Ba ô địa chỉ: chọn tỉnh thành, chọn xã phường, gõ số nhà. old: địa chỉ gõ tay lưu từ bản app cũ. */
export function AddressFields({ value, errors, old, onChange, onErrors }: {
  value: Place; errors: Record<string, string>; old?: string; onChange: (value: Place) => void; onErrors: (errors: Record<string, string>) => void;
}) {
  const navigate = useNavigate();
  // Bảng chọn nằm trong lịch sử trang, nên nút Quay lại của điện thoại đóng bảng chứ không rời màn hình.
  const { state } = useLocation() as { state?: { picking?: Level } | null };
  const { province, ward } = findPlace(value);
  const picking = state?.picking === "ward" && !province ? "province" : state?.picking;
  const open = (level: Level) => navigate(".", { state: { picking: level }, animate: false });

  const pick = (code: string) => {
    onErrors({ ...errors, [picking!]: "" });
    if (picking === "ward") {
      onChange({ ...value, ward: code });
      navigate(-1);
      return;
    }
    if (code !== value.province) onChange({ ...value, province: code, ward: "" });
    navigate(".", { state: { picking: "ward" }, replace: true, animate: false });
  };

  return (
    <>
      <PlacePick label="Tỉnh, thành phố" empty="Chọn tỉnh, thành phố" name={province?.[1]} error={errors.province} onOpen={() => open("province")} />
      <PlacePick label="Xã, phường" empty="Chọn xã, phường" name={ward?.[1]} error={errors.ward} onOpen={() => open(province ? "ward" : "province")} />
      <Field
        label="Số nhà, tên đường"
        autoComplete="address-line1"
        placeholder="12 Nguyễn Trãi, hoặc tên thôn, ấp"
        maxLength={200}
        value={value.street}
        error={errors["receiver.address"]}
        help={old && !ward ? `Địa chỉ bạn lưu trước đây: ${old}` : undefined}
        onChange={(e) => {
          onChange({ ...value, street: e.target.value });
          onErrors({ ...errors, "receiver.address": "" });
        }}
      />
      {picking && (
        <PlaceSheet
          key={picking}
          title={picking === "ward" ? `Xã, phường ở ${bare(province![1])}` : "Tỉnh, thành phố"}
          units={picking === "ward" ? province![2] : PROVINCES}
          chosen={value[picking]}
          onPick={pick}
          onClose={() => navigate(-1)}
        />
      )}
    </>
  );
}
