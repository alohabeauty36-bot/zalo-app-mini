import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { followOA, getUserInfo } from "zmp-sdk/apis";
import { useSnackbar } from "zmp-ui";
import { read, write } from "./storage";

/**
 * Khách vào xem hàng không cần đăng nhập. Chỉ đăng nhập khi khách bấm Quan tâm Zalo OA, hoặc bấm Đặt hàng.
 * Màn hình chỉ gọi getPoints khi followed, getOrders khi known: hai hàm đó tự đăng nhập.
 */
type Member = {
  /** Đã bấm Quan tâm Zalo OA. */
  followed: boolean;
  /** Đã quan tâm hoặc đã đặt đơn, nên có đơn hàng để xem. */
  known: boolean;
  /** Tên Zalo, trống khi khách không cho đọc. */
  name: string;
  /** Ảnh đại diện Zalo, trống khi khách không cho đọc hoặc chưa đặt ảnh. */
  avatar: string;
  follow: () => Promise<void>;
  markOrdered: () => void;
};
type Saved = { followed?: boolean; ordered?: boolean };

const KEY = "khach";

/** ask: hiện bảng xin phép của Zalo nếu khách chưa cho đọc tên. Khách từ chối thì vẫn đăng nhập được, chỉ không có tên. */
const readProfile = (ask: boolean) =>
  getUserInfo({ autoRequestPermission: ask }).then(
    ({ userInfo }) => ({ name: userInfo.name ?? "", avatar: userInfo.avatar ?? "" }),
    () => ({ name: "", avatar: "" }),
  );

const Context = createContext<Member>(null!);
export const useMember = () => useContext(Context);

export function MemberProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState(() => read<Saved>(KEY, {}));
  const [profile, setProfile] = useState({ name: "", avatar: "" });

  useEffect(() => {
    // Khách cũ mở lại app: lấy lại tên đã được cho phép, không hỏi thêm.
    if (saved.followed) readProfile(false).then(setProfile);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = (change: Saved) =>
    setSaved((old) => {
      const next = { ...old, ...change };
      write(KEY, next);
      return next;
    });

  const follow = async () => {
    await followOA({ id: import.meta.env.VITE_OA_ID });
    setProfile(await readProfile(true));
    save({ followed: true });
  };

  return (
    <Context.Provider
      value={{ followed: !!saved.followed, known: !!(saved.followed || saved.ordered), ...profile, follow, markOrdered: () => save({ ordered: true }) }}
    >
      {children}
    </Context.Provider>
  );
}

/** Nút Quan tâm Zalo OA. Cạnh nút luôn có lời nói khách được gì, để khách biết lý do trước khi Zalo hỏi. */
export function FollowButton({ secondary }: { secondary?: boolean }) {
  const { follow } = useMember();
  const { openSnackbar } = useSnackbar();
  const [busy, setBusy] = useState(false);

  const press = async () => {
    setBusy(true);
    try {
      await follow();
    } catch (e) {
      const refused = Number((e as { code?: unknown })?.code) === -201;
      openSnackbar(
        refused
          ? { type: "info", text: "Bạn chưa quan tâm Zalo OA. Bạn vẫn xem và đặt hàng bình thường." }
          : { type: "error", text: "Chưa quan tâm được Zalo OA. Mở ứng dụng trong Zalo trên điện thoại rồi thử lại.", duration: 5000 },
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <button type="button" className={secondary ? "btn second" : "btn"} disabled={busy} onClick={press}>
      {busy ? "Đang chờ Zalo" : "Quan tâm Zalo OA"}
    </button>
  );
}

/** Tấm mời lớn, thay cho nội dung cần đăng nhập. */
export const Invite = ({ title, text }: { title: string; text: string }) => (
  <div className="invite">
    <h2>{title}</h2>
    <p>{text}</p>
    <FollowButton />
  </div>
);
