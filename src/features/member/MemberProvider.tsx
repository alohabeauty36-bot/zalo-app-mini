import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { read, write } from "../../services/storage";
import { followStore, readProfile } from "../../services/zalo";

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
    await followStore();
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
