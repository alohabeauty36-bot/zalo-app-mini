import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "zmp-ui";
import { Field } from "../../components/Field";
import { Icon } from "../../components/Icon";
import { loadReceiver, type Place } from "../../services/storage";
import data from "./dia-gioi.json";

/** Địa giới hai cấp từ 1/7/2025: tỉnh thành rồi tới xã phường, không còn quận huyện. Cập nhật bằng tools/cap-nhat-dia-gioi.mjs. */
type Unit = [code: string, name: string];
const PROVINCES = data as unknown as [...Unit, wards: Unit[]][];

/** Các tỉnh cũ đã nhập vào từng tỉnh thành, theo mã, để khách quen tên cũ vẫn tìm ra. */
const MERGED: Record<string, string> = {
  "08": "Hà Giang", "15": "Yên Bái", "19": "Bắc Kạn", "25": "Hòa Bình, Vĩnh Phúc", "24": "Bắc Giang",
  "33": "Thái Bình", "31": "Hải Dương", "37": "Hà Nam, Nam Định", "44": "Quảng Bình", "48": "Quảng Nam",
  "51": "Kon Tum", "52": "Bình Định", "56": "Ninh Thuận", "68": "Đắk Nông, Bình Thuận", "66": "Phú Yên",
  "79": "Bình Dương, Bà Rịa - Vũng Tàu", "75": "Bình Phước", "80": "Long An", "92": "Sóc Trăng, Hậu Giang",
  "86": "Bến Tre, Trà Vinh", "82": "Tiền Giang", "96": "Bạc Liêu", "91": "Kiên Giang",
};
const bare = (name: string) => name.replace(/^(Thành phố|Tỉnh|Phường|Xã|Đặc khu) /, "");

export const NO_PLACE: Place = { province: "", ward: "", street: "" };

const find = ({ province, ward }: Place) => {
  const p = PROVINCES.find(([code]) => code === province);
  return { province: p, ward: p?.[2].find(([code]) => code === ward) };
};

/** Địa chỉ khách lưu lần trước. Xã phường đã đổi mã trong danh sách mới thì để khách chọn lại. */
export const loadPlace = (): Place => {
  const place = loadReceiver().place ?? NO_PLACE;
  const { province, ward } = find(place);
  return { province: province?.[0] ?? "", ward: ward?.[0] ?? "", street: place.street.trim() };
};

/** Dòng địa chỉ gửi cho cửa hàng, trống khi khách chưa điền đủ. */
export const addressText = (place: Place) => {
  const { province, ward } = find(place);
  const street = place.street.trim();
  return province && ward && street ? `${street}, ${ward[1]}, ${province[1]}` : "";
};

/** Lỗi từng ô, trống khi đã đủ. Ô số nhà dùng tên receiver.address để hiện cả lỗi máy chủ báo về địa chỉ. */
export const checkPlace = (place: Place) => {
  const { province, ward } = find(place);
  const wrong: Record<string, string> = {};
  if (!province) wrong.province = "Chọn tỉnh, thành phố nhận hàng.";
  if (!ward) wrong.ward = "Chọn xã, phường nhận hàng.";
  if (!place.street.trim()) wrong["receiver.address"] = "Điền số nhà, tên đường để cửa hàng giao tới.";
  return wrong;
};

type Level = "province" | "ward";

/** Ba ô địa chỉ: chọn tỉnh thành, chọn xã phường, gõ số nhà. old: địa chỉ gõ tay lưu từ bản app cũ. */
export function AddressFields({ value, errors, old, onChange, onErrors }: {
  value: Place; errors: Record<string, string>; old?: string; onChange: (value: Place) => void; onErrors: (errors: Record<string, string>) => void;
}) {
  const navigate = useNavigate();
  // Bảng chọn nằm trong lịch sử trang, nên nút Quay lại của điện thoại đóng bảng chứ không rời màn hình.
  const { state } = useLocation() as { state?: { picking?: Level } | null };
  const { province, ward } = find(value);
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
      <Pick label="Tỉnh, thành phố" empty="Chọn tỉnh, thành phố" name={province?.[1]} error={errors.province} onOpen={() => open("province")} />
      <Pick label="Xã, phường" empty="Chọn xã, phường" name={ward?.[1]} error={errors.ward} onOpen={() => open(province ? "ward" : "province")} />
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
        <Sheet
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

function Pick({ label, empty, name, error, onOpen }: { label: string; empty: string; name?: string; error?: string; onOpen: () => void }) {
  return (
    <div className={`field${error ? " wrong" : ""}`}>
      {label}
      <button type="button" className={`pick${name ? "" : " empty"}`} aria-label={`${label}: ${name ?? "chưa chọn"}`} aria-haspopup="dialog" onClick={onOpen}>
        {name ?? empty}
        <Icon name="down" size={18} />
      </button>
      {error && <span className="error">{error}</span>}
    </div>
  );
}

/** Chữ thường, không dấu: khách gõ "da nang" vẫn ra Đà Nẵng. */
const plain = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/đ/g, "d").replace(/[^a-z0-9]+/g, " ").trim();
const initials = (text: string) => plain(text).split(" ").map((word) => word[0]).join("");

function Sheet({ title, units, chosen, onPick, onClose }: { title: string; units: Unit[] | typeof PROVINCES; chosen: string; onPick: (code: string) => void; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const done = useRef(false);
  // Bấm nhanh hai lần chỉ tính một, không thì lùi mất cả màn hình đặt hàng.
  const once = (action: () => void) => () => {
    if (done.current) return;
    done.current = true;
    action();
  };
  const close = once(onClose);

  useEffect(() => {
    const app = document.getElementById("app")!;
    const before = document.activeElement as HTMLElement | null;
    app.inert = true; // phần phía sau không bấm, không đọc tới được khi bảng đang mở
    box.current!.focus({ preventScroll: true });
    box.current!.querySelector("[aria-pressed=true]")?.scrollIntoView({ block: "center" });
    return () => {
      app.inert = false;
      before?.focus({ preventScroll: true });
    };
  }, []);

  const rows = useMemo(
    () =>
      units.map(([code, name]) => {
        const old = units === PROVINCES ? MERGED[code] : undefined;
        return { code, name, old, words: ` ${plain(`${name} ${old ?? ""}`)}`, short: initials(bare(name)) };
      }),
    [units],
  );
  const want = plain(query).replace(/^tp /, "");
  const shown = want ? rows.filter((r) => r.words.includes(` ${want}`) || r.short === want) : rows;

  return createPortal(
    <>
      <div className="sheet-back" onClick={close} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={box} onKeyDown={(e) => e.key === "Escape" && close()}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="link" onClick={close}>
            Đóng
          </button>
        </div>
        <label className="search">
          <Icon name="search" size={20} />
          <input type="search" aria-label="Tìm theo tên" placeholder="Tìm theo tên" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        {shown.length ? (
          <ul>
            {shown.map((r) => (
              <li key={r.code}>
                <button type="button" aria-pressed={r.code === chosen} onClick={once(() => onPick(r.code))}>
                  <span>
                    {r.name}
                    {r.old && <small>Gồm cả {r.old} cũ</small>}
                  </span>
                  {r.code === chosen && <Icon name="check" size={20} />}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="none">Không có tên này. Nhiều nơi đã đổi tên khi sáp nhập, bạn tìm theo tên mới trên VNeID hoặc hỏi cửa hàng.</p>
        )}
      </div>
    </>,
    document.body,
  );
}
