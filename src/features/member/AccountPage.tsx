import { useNavigate } from "zmp-ui";
import { MenuRow } from "../../components/MenuRow";
import { Screen } from "../../components/Screen";
import { loadReceiver } from "../../services/storage";
import { callStore } from "../../services/zalo";
import { useFavorites } from "../favorites/FavoritesProvider";
import { useStore } from "../store/useStore";
import { FollowButton } from "./FollowButton";
import { useMember } from "./MemberProvider";
import { OrderCounts } from "./OrderCounts";
import { Profile } from "./Profile";

export function AccountPage() {
  const navigate = useNavigate();
  const { followed, known } = useMember();
  const { ids } = useFavorites();
  const phone = useStore().data?.phone;
  return (
    <Screen title="Tài khoản" tabs green={followed}>
      {followed ? (
        <Profile />
      ) : (
        <div className="invite">
          <h2>Chào bạn, mình làm quen nhé</h2>
          <p>Quan tâm Zalo OA để xem điểm, đổi quà và xem lại đơn đã đặt.</p>
          <FollowButton />
        </div>
      )}
      <div className="stack">
        <div className="card my-orders">
          <h2>Đơn của bạn</h2>
          {known && <OrderCounts />}
          <MenuRow icon="note" name="Lịch sử mua hàng" about="Xem lại và mua lại đơn cũ" onClick={() => navigate("/don-hang?loc=da-giao", { animate: false })} />
        </div>
        <div className="card list">
          <MenuRow icon="heart" name="Sản phẩm yêu thích" about={ids.length ? `${ids.length} món đã lưu` : "Chưa lưu món nào"} onClick={() => navigate("/yeu-thich")} />
          <MenuRow icon="pin" name="Thông tin nhận hàng" about={loadReceiver().address || "Chưa có, điền trước để đặt nhanh"} onClick={() => navigate("/nguoi-nhan")} />
        </div>
        <div className="card list">
          <MenuRow icon="chat" name="Nhắn tin với cửa hàng" about="Trả lời ngay trong Zalo" onClick={() => navigate("/nhan-tin")} />
          {phone && <MenuRow icon="call" name="Gọi cửa hàng" about={phone} onClick={() => callStore(phone)} />}
          <MenuRow icon="doc" name="Chính sách và thông tin cửa hàng" about="Giao hàng, đổi trả, bảo mật" onClick={() => navigate("/chinh-sach")} />
        </div>
      </div>
    </Screen>
  );
}
