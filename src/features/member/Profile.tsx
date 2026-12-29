import { useNavigate } from "zmp-ui";
import { Icon } from "../../components/Icon";
import { useLoad } from "../../hooks/useLoad";
import { getPoints, type Points } from "../../services/api";
import { number } from "../../utils/format";
import { useMember } from "./MemberProvider";

/** Tên, ảnh Zalo và số điểm. Chỉ dùng khi khách đã quan tâm OA. */
export function Profile() {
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
          <p>{points.data?.tier?.current ? `Thành viên hạng ${points.data.tier.current}` : "Đã quan tâm Zalo OA"}</p>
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
