import { useLocation, useNavigate } from "zmp-ui";
import { Chips } from "../../components/Chips";
import { Screen } from "../../components/Screen";
import { Invite } from "../member/Invite";
import { useMember } from "../member/MemberProvider";
import { FILTERS } from "./orderFilters";
import { OrderList } from "./OrderList";

export function OrdersPage() {
  const { known } = useMember();
  const navigate = useNavigate();
  const { search, state } = useLocation();
  // Vừa đặt xong mà xem danh sách đơn thì trang trước là giỏ đã trống, nên quay về Tài khoản.
  const back = state?.placed ? () => navigate("/tai-khoan", { replace: true }) : true;
  if (!known) {
    return (
      <Screen title="Đơn mua" back={back}>
        <Invite title="Xem lại đơn đã đặt" text="Đơn bạn đặt sẽ hiện ở đây. Đã đặt trước đó thì bấm Quan tâm Zalo OA để xem lại." />
      </Screen>
    );
  }
  const id = new URLSearchParams(search).get("loc") ?? "";
  const filter = FILTERS.find((f) => f.id === id) ?? FILTERS[0];
  const pick = (to: string) => navigate(`/don-hang${to && `?loc=${to}`}`, { replace: true, animate: false, state });
  return (
    <Screen title="Đơn mua" back={back}>
      <Chips items={FILTERS} value={filter.id} onPick={pick} />
      <OrderList key={filter.id} filter={filter} />
    </Screen>
  );
}
