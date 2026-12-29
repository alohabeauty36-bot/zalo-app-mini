import { useState } from "react";
import { useSnackbar } from "zmp-ui";
import { Icon } from "../../components/Icon";
import { setOffers } from "../../services/api";
import { messageOf } from "../../utils/errors";
import { CAM_KET } from "../store/policies";
import { useOffers } from "./useOffers";

/** Khách tự bật, tắt tin ưu đãi. Chưa có đơn nào thì cửa hàng chưa có số để nhắn, nên ẩn. */
export function OffersSwitch() {
  const { openSnackbar } = useSnackbar();
  const { data, replace } = useOffers();
  const [saving, setSaving] = useState(false);
  if (data?.agreed == null) return null;

  const change = async (agreed: boolean) => {
    setSaving(true);
    try {
      replace(await setOffers(agreed));
      openSnackbar({ type: "success", text: agreed ? "Đã bật. Cửa hàng sẽ nhắn khi có ưu đãi cho bạn." : "Đã tắt. Cửa hàng không nhắn tin ưu đãi cho bạn nữa." });
    } catch (e) {
      openSnackbar({ type: "error", text: messageOf(e), duration: 5000 });
    } finally {
      setSaving(false);
    }
  };

  return (
    <label className="menu-row">
      <Icon name="chat" />
      <span>
        <b>Nhận tin ưu đãi qua Zalo</b>
        <small>{data.agreed ? `Đang bật, tối đa ${CAM_KET.tinUuDai} tin mỗi tháng` : "Đang tắt"}</small>
      </span>
      <input type="checkbox" className="tick" checked={data.agreed} disabled={saving} onChange={(e) => change(e.target.checked)} />
    </label>
  );
}
