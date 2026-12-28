import { Icon } from "../../components/Icon";
import { Screen } from "../../components/Screen";
import { useChat } from "../../hooks/useChat";
import { useLoad } from "../../hooks/useLoad";
import { getOrders, type Order } from "../../services/api";
import { callStore } from "../../services/zalo";
import { money } from "../../utils/format";
import { useMember } from "../member/MemberProvider";
import { isOver, STATUS } from "../orders/status";
import { loadStore } from "./loadStore";

const TOPICS = [
  ["Tư vấn chọn món", "Trà, cà phê, ngũ cốc hợp với bạn", "Nhờ cửa hàng tư vấn giúp mình chọn món."],
  ["Đổi, hủy, báo hàng lỗi", "Nhớ kèm mã đơn và ảnh nếu có", "Mình cần đổi hoặc hủy đơn, mã đơn là: "],
  ["Chuyện khác", "Mở khung chat trống", ""],
];

export function ContactPage() {
  const { known } = useMember();
  const chat = useChat();
  const store = useLoad(loadStore, [], "store");
  // Đơn đang giao dở lên đầu cho nhanh. Không tải được thì vẫn còn các mục chung.
  const orders = useLoad<Order[]>(() => (known ? getOrders().then((r) => r.items) : Promise.resolve([])), [known]);
  const open = (orders.data ?? []).filter((o) => !isOver(o)).slice(0, 2);
  const phone = store.data?.phone;
  const topics = [...open.map((o) => [`Đơn ${o.code}`, `${STATUS[o.status]}, ${money(o.total)}`, `Mình muốn hỏi về đơn ${o.code}.`]), ...TOPICS];
  return (
    <Screen title="Nhắn tin" back>
      <div className="stack">
        <div className="lead">
          <h2>Bạn cần hỏi gì?</h2>
          <p>Chọn một mục, khung chat Zalo sẽ mở với tin soạn sẵn. Bạn sửa lại rồi mới gửi.</p>
        </div>
        <div className="card list">
          {topics.map(([name, about, message]) => (
            <button key={name} type="button" className="menu-row" onClick={() => chat(message)}>
              <span>
                <b>{name}</b>
                <small>{about}</small>
              </span>
              <Icon name="chat" size={22} />
            </button>
          ))}
        </div>
        {phone && (
          <button type="button" className="btn second" onClick={() => callStore(phone)}>
            <Icon name="call" size={20} /> Cần gấp thì gọi {phone}
          </button>
        )}
      </div>
    </Screen>
  );
}
