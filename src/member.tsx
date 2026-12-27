import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { followOA, getUserInfo, nativeStorage } from "zmp-sdk/apis";
import { Button, useSnackbar } from "zmp-ui";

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
  follow: () => Promise<void>;
  markOrdered: () => void;
};
type Saved = { followed?: boolean; ordered?: boolean };

const KEY = "khach";

// Giống giỏ hàng: chưa có quyền Native Storage thì chỉ nhớ tới khi đóng app, lần sau khách bấm Quan tâm lại.
function load(): Saved {
  try {
    return JSON.parse(nativeStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

/** ask: hiện bảng xin phép của Zalo nếu khách chưa cho đọc tên. Khách từ chối thì vẫn đăng nhập được, chỉ không có tên. */
const readName = (ask: boolean) =>
  getUserInfo({ autoRequestPermission: ask }).then(
    ({ userInfo }) => userInfo.name ?? "",
    () => "",
  );

const Context = createContext<Member>(null!);
export const useMember = () => useContext(Context);

export function MemberProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState(load);
  const [name, setName] = useState("");

  useEffect(() => {
    // Khách cũ mở lại app: lấy lại tên đã được cho phép, không hỏi thêm.
    if (saved.followed) readName(false).then(setName);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = (change: Saved) =>
    setSaved((old) => {
      const next = { ...old, ...change };
      try {
        nativeStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // xem chú thích ở load
      }
      return next;
    });

  const follow = async () => {
    await followOA({ id: import.meta.env.VITE_OA_ID });
    setName(await readName(true));
    save({ followed: true });
  };

  return (
    <Context.Provider
      value={{ followed: !!saved.followed, known: !!(saved.followed || saved.ordered), name, follow, markOrdered: () => save({ ordered: true }) }}
    >
      {children}
    </Context.Provider>
  );
}

/** Lời mời quan tâm. text nói khách được gì, để khách biết lý do trước khi Zalo hỏi. */
export function FollowOA({ text }: { text: string }) {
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
    <div className="notice">
      <p>{text}</p>
      <Button size="medium" loading={busy} disabled={busy} onClick={press}>
        Quan tâm Zalo OA
      </Button>
    </div>
  );
}
