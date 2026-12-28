import { Icon } from "../../components/Icon";
import { useChat } from "../../hooks/useChat";
import { callStore } from "../../services/zalo";

/** Nhắn tin hoặc gọi cửa hàng về đơn này. */
export function OrderHelp({ code, phone }: { code: string; phone?: string }) {
  const chat = useChat();
  return (
    <div className="card">
      <p className="hint">Cần đổi, hủy hoặc hỏi về đơn {code}</p>
      <div className="pair">
        <button type="button" className="btn second" onClick={() => chat(`Mình muốn hỏi về đơn ${code}.`)}>
          <Icon name="chat" size={20} /> Nhắn tin
        </button>
        {phone && (
          <button type="button" className="btn second" onClick={() => callStore(phone)}>
            <Icon name="call" size={20} /> Gọi
          </button>
        )}
      </div>
    </div>
  );
}
