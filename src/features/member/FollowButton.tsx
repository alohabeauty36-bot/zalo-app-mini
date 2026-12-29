import { useState } from "react";
import { useSnackbar } from "zmp-ui";
import { isRefused } from "../../services/zalo";
import { AgreeLine } from "../store/AgreeLine";
import { useMember } from "./MemberProvider";

/** Nút Quan tâm Zalo OA. Cạnh nút luôn có lời nói khách được gì, để khách biết lý do trước khi Zalo hỏi. */
export function FollowButton({ secondary }: { secondary?: boolean }) {
  const { follow } = useMember();
  const { openSnackbar } = useSnackbar();
  const [busy, setBusy] = useState(false);

  const press = async () => {
    setBusy(true);
    try {
      await follow();
    } catch (e) {
      openSnackbar(
        isRefused(e)
          ? { type: "info", text: "Bạn chưa quan tâm Zalo OA. Bạn vẫn xem và đặt hàng bình thường." }
          : { type: "error", text: "Chưa quan tâm được Zalo OA. Mở ứng dụng trong Zalo trên điện thoại rồi thử lại.", duration: 5000 },
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" className={secondary ? "btn second" : "btn"} disabled={busy} onClick={press}>
        {busy ? "Đang chờ Zalo" : "Quan tâm Zalo OA"}
      </button>
      <AgreeLine text="Bấm nút là bạn đồng ý với" name="Chính sách bảo mật" to="/chinh-sach/bao-mat" />
    </>
  );
}
