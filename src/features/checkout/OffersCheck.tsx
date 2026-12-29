import { CAM_KET } from "../store/policies";

/** Xin phép nhắn tin ưu đãi. Đứng riêng, không tích sẵn, không tích vẫn đặt được: khách phải tự chọn, không gộp vào câu đồng ý mua hàng. */
export const OffersCheck = ({ checked, onChange }: { checked: boolean; onChange: (on: boolean) => void }) => (
  <div className="card">
    <label className="check offers">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        <b>Nhận tin ưu đãi qua Zalo (không bắt buộc)</b>
        <small>Cửa hàng dùng tên, số điện thoại, lịch sử mua để nhắn tặng voucher, tối đa {CAM_KET.tinUuDai} tin mỗi tháng. Tắt lúc nào cũng được ở Tài khoản.</small>
      </span>
    </label>
  </div>
);
