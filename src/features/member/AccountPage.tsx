import { useNavigate } from "zmp-ui";
import { MenuRow } from "../../components/MenuRow";
import { Screen } from "../../components/Screen";
import { loadReceiver } from "../../services/storage";
import { callStore } from "../../services/zalo";
import { useFavorites } from "../favorites/FavoritesProvider";
import { resetNews } from "../news/NewsPage";
import { useLatestArticles } from "../news/useArticles";
import { WaitingReviews } from "../reviews/WaitingReviews";
import { useStore } from "../store/useStore";
import { number } from "../../utils/format";
import { FollowButton } from "./FollowButton";
import { useMember } from "./MemberProvider";
import { OffersSwitch } from "./OffersSwitch";
import { OrderCounts } from "./OrderCounts";
import { Profile } from "./Profile";

export function AccountPage() {
  const navigate = useNavigate();
  const { followed } = useMember();
  const { ids } = useFavorites();
  const hasNews = useLatestArticles().length > 0;
  const openNews = () => {
    resetNews();
    navigate("/tin-tuc");
  };
  const { phone, referral, wheel } = useStore().data ?? {};
  return (
    <Screen title="Tài khoản" tabs>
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
          <h2>Đơn mua</h2>
          <OrderCounts />
          <MenuRow icon="note" name="Tất cả đơn" about="Xem lại và mua lại đơn cũ" onClick={() => navigate("/don-hang")} />
        </div>
        <WaitingReviews />
        <div className="card list">
          {wheel && <MenuRow icon="star" name="Vòng quay" about="Nhận hàng xong được quay trúng mã giảm giá" onClick={() => navigate("/vong-quay")} />}
          {referral && <MenuRow icon="gift" name="Giới thiệu bạn bè" about={`Mỗi người được ${number(referral.points)} điểm`} onClick={() => navigate("/gioi-thieu")} />}
          <MenuRow icon="heart" name="Sản phẩm yêu thích" about={ids.length ? `${ids.length} món đã lưu` : "Chưa lưu món nào"} onClick={() => navigate("/yeu-thich")} />
          <MenuRow icon="pin" name="Thông tin nhận hàng" about={loadReceiver().address || "Chưa có, điền trước để đặt nhanh"} onClick={() => navigate("/nguoi-nhan")} />
          <OffersSwitch />
        </div>
        <div className="card list">
          {hasNews && <MenuRow icon="note" name="Tin tức" about="Cỏ cây, bài thuốc dân gian, sức khỏe" onClick={openNews} />}
          <MenuRow icon="chat" name="Nhắn tin với cửa hàng" about="Trả lời ngay trong Zalo" onClick={() => navigate("/nhan-tin")} />
          {phone && <MenuRow icon="call" name="Gọi cửa hàng" about={phone} onClick={() => callStore(phone)} />}
          <MenuRow icon="doc" name="Chính sách và thông tin cửa hàng" about="Giao hàng, đổi trả, bảo mật" onClick={() => navigate("/chinh-sach")} />
        </div>
      </div>
    </Screen>
  );
}
