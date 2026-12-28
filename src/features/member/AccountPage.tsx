import { useNavigate } from "zmp-ui";
import { Icon } from "../../components/Icon";
import { MenuRow } from "../../components/MenuRow";
import { Screen } from "../../components/Screen";
import { useLoad } from "../../hooks/useLoad";
import { getOrders, getPoints, type Order, type Points } from "../../services/api";
import { loadReceiver } from "../../services/storage";
import { callStore } from "../../services/zalo";
import { number } from "../../utils/format";
import { useFavorites } from "../favorites/FavoritesProvider";
import { loadStore } from "../store/loadStore";
import { FollowButton, useMember } from "./MemberProvider";

const SHORTCUTS: { id: string; name: string; statuses: Order["status"][] }[] = [
  { id: "cho-giao", name: "Chờ giao", statuses: ["new", "confirmed"] },
  { id: "dang-giao", name: "Đang giao", statuses: ["shipping"] },
  { id: "da-giao", name: "Đã giao", statuses: ["done"] },
];

export function AccountPage() {
  const navigate = useNavigate();
  const { followed, known } = useMember();
  const { ids } = useFavorites();
  const store = useLoad(loadStore, [], "store");
  const phone = store.data?.phone;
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
          {known && <Counts />}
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

function Profile() {
  const navigate = useNavigate();
  const { name, avatar } = useMember();
  const points = useLoad<Points>(getPoints, [], "points");
  const shown = name || "Khách quen";
  return (
    <>
      <div className="profile">
        <span className="avatar" aria-hidden="true">
          {avatar ? <img src={avatar} alt="" /> : shown.charAt(0)}
        </span>
        <div>
          <h2>{shown}</h2>
          <p>Đã quan tâm Zalo OA</p>
        </div>
      </div>
      <button type="button" className="points-card" onClick={() => navigate("/diem")}>
        {points.data && <strong>{number(points.data.points)}</strong>}
        <span>
          <b>{points.data ? "điểm của bạn" : "Điểm của bạn"}</b>
          Xem quà và voucher đổi được
        </span>
        <Icon name="right" size={20} />
      </button>
    </>
  );
}

function Counts() {
  const navigate = useNavigate();
  const { data } = useLoad(() => getOrders(), [], "orders:");
  // Máy chủ chưa trả counts mà khách có nhiều trang đơn thì đếm sẽ thiếu, nên chỉ hiện tên mục.
  const count = (statuses: Order["status"][]) =>
    data?.counts ? statuses.reduce((sum, s) => sum + (data.counts![s] ?? 0), 0) : data?.total_pages === 1 ? data.items.filter((o) => statuses.includes(o.status)).length : null;
  return (
    <div className="counts">
      {SHORTCUTS.map(({ id, name, statuses }) => {
        const n = count(statuses);
        return (
          <button key={id} type="button" className={n ? "some" : ""} onClick={() => navigate(`/don-hang?loc=${id}`, { animate: false })}>
            {n !== null && <strong>{number(n)}</strong>}
            {name}
          </button>
        );
      })}
    </div>
  );
}
