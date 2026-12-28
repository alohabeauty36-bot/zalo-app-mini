import { Icon } from "../../components/Icon";
import { Row } from "../../components/Row";
import { Screen } from "../../components/Screen";
import { useLoad } from "../../hooks/useLoad";
import { callStore } from "../../services/zalo";
import { loadStore } from "./loadStore";

export function PolicyPage() {
  const { data: store } = useLoad(loadStore);
  return (
    <Screen title="Chính sách" back>
      <div className="stack">
        <div className="card prose-card">
          <h2>Đơn vị bán hàng</h2>
          <Row label="Tên">{import.meta.env.VITE_DON_VI}</Row>
          <Row label="Địa chỉ">{import.meta.env.VITE_DIA_CHI}</Row>
          {store?.phone && (
            <button type="button" className="btn second" onClick={() => callStore(store.phone)}>
              <Icon name="call" size={20} /> Gọi cửa hàng {store.phone}
            </button>
          )}
        </div>
        <div className="card prose-card">
          <h2>Đặt hàng và giao hàng</h2>
          <p>Sau khi bạn đặt, cửa hàng gọi xác nhận rồi mới giao. Phí giao hàng hiện trước khi bạn bấm Đặt hàng.</p>
          <p>Bạn trả tiền khi nhận hàng, hoặc chuyển khoản theo thông tin trong đơn nếu cửa hàng có mở cách này.</p>
        </div>
        <div className="card prose-card">
          <h2>Đổi, hủy, hoàn tiền</h2>
          <p>Muốn đổi, hủy đơn hoặc báo hàng lỗi, bạn gọi số điện thoại của cửa hàng và đọc mã đơn. Cửa hàng thỏa thuận cách xử lý và hoàn tiền trực tiếp với bạn.</p>
        </div>
        <div className="card prose-card">
          <h2>Bảo vệ thông tin cá nhân</h2>
          <p>Cửa hàng lưu mã tài khoản Zalo của bạn trong ứng dụng này, tên, số điện thoại, địa chỉ, ghi chú và nội dung đơn hàng.</p>
          <p>Bạn xem hàng không cần đăng nhập. Ứng dụng chỉ nhận mã tài khoản khi bạn bấm Quan tâm Zalo OA hoặc Đặt hàng. Khi bạn đồng ý, tên Zalo được dùng để điền sẵn tên người nhận.</p>
          <p>Giỏ hàng, sản phẩm yêu thích và thông tin nhận hàng bạn lưu sẵn chỉ nằm trên điện thoại của bạn. Bạn xóa thông tin nhận hàng ở Tài khoản, mục Thông tin nhận hàng.</p>
          <p>Thông tin dùng để giao hàng, liên hệ về đơn và tính điểm. Cửa hàng chỉ đưa tên, số điện thoại, địa chỉ cho bên giao hàng.</p>
          <p>Muốn xem, sửa hoặc xóa thông tin, bạn gọi số điện thoại của cửa hàng.</p>
        </div>
      </div>
    </Screen>
  );
}
