import { useState } from "react";
import { useNavigate, useSnackbar } from "zmp-ui";
import { Bones } from "../../components/Loading";
import { LoadError, Notice } from "../../components/Notice";
import { Row } from "../../components/Row";
import { Screen } from "../../components/Screen";
import { useLoad } from "../../hooks/useLoad";
import { getReferral, type Referral, type Store } from "../../services/api";
import { isRefused, shareLink } from "../../services/zalo";
import { money, number } from "../../utils/format";
import { useMember } from "../member/MemberProvider";
import { useStore } from "../store/useStore";
import { withCode } from "./referral";

export function ReferralPage() {
  const navigate = useNavigate();
  const { known } = useMember();
  const store = useStore();
  const mine = useLoad<Referral | null>(() => (known ? getReferral() : Promise.resolve(null)), [known], known ? "referral" : "");
  const error = store.error ?? mine.error;
  const reload = () => {
    store.reload();
    mine.reload();
  };
  return (
    <Screen title="Giới thiệu bạn bè" back>
      {store.data && !store.data.referral ? (
        <Notice title="Chưa có chương trình" text="Cửa hàng đang không tặng điểm giới thiệu. Bạn quay lại sau nhé." action="Xem sản phẩm" onAction={() => navigate("/", { replace: true })} />
      ) : store.data && mine.data !== undefined ? (
        <Program store={store.data} offer={store.data.referral!} mine={mine.data} />
      ) : error ? (
        <LoadError error={error} onRetry={reload} />
      ) : (
        <Bones />
      )}
    </Screen>
  );
}

function Program({ store, offer, mine }: { store: Store; offer: NonNullable<Store["referral"]>; mine: Referral | null }) {
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();
  const [busy, setBusy] = useState(false);
  const code = mine?.code ?? "";

  const share = async () => {
    setBusy(true);
    try {
      await shareLink({
        title: `Mua hàng ở ${store.name}`.slice(0, 100),
        description: `Đặt đơn đầu tiên từ link này, nhận hàng xong cả hai cùng được ${number(offer.points)} điểm đổi quà.`,
        thumbnail: store.logo ?? "",
        path: withCode("/", code),
      });
    } catch (e) {
      if (!isRefused(e)) openSnackbar({ type: "error", text: "Chưa mở được phần chia sẻ. Mở ứng dụng trong Zalo trên điện thoại, hoặc cập nhật Zalo rồi thử lại.", duration: 5000 });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack">
      <div className="balance">
        <b>Bạn và bạn của bạn, mỗi người được</b>
        <strong>{number(offer.points)}</strong>
        <span>điểm, dùng để đổi quà và voucher.</span>
      </div>
      <div className="card policy">
        <h2>Cách nhận điểm</h2>
        <ul>
          <li>Gửi link cho bạn bè chưa từng mua ở cửa hàng. Link chia sẻ sản phẩm của bạn cũng được tính.</li>
          <li>Bạn của bạn đặt đơn đầu tiên{offer.min_goods > 0 && ` có tiền hàng từ ${money(offer.min_goods)}`} từ link đó.</li>
          <li>Đơn đã giao và đã thanh toán thì cả hai được cộng điểm. Trả hàng thì điểm bị trừ lại.</li>
          <li>Cùng tài khoản Zalo hoặc cùng số điện thoại thì không tính.</li>
        </ul>
      </div>
      {code ? (
        <button type="button" className="btn" disabled={busy} onClick={share}>
          Gửi link cho bạn bè
        </button>
      ) : (
        <div className="card">
          <h2>Bạn chưa có link giới thiệu</h2>
          <p className="hint">Nhận xong đơn hàng đầu tiên của mình thì bạn có link để gửi.</p>
          <button type="button" className="btn second" onClick={() => navigate("/", { replace: true })}>
            Xem sản phẩm
          </button>
        </div>
      )}
      {mine && (!!code || mine.joined + mine.waiting > 0) && (
        <div className="card">
          <h2>Kết quả của bạn</h2>
          <Row label="Bạn bè đã mua xong">{number(mine.joined)}</Row>
          <Row label="Đang chờ giao hàng">{number(mine.waiting)}</Row>
          <Row className="gift" label="Điểm đã được cộng">
            {number(mine.earned)}
          </Row>
        </div>
      )}
    </div>
  );
}
