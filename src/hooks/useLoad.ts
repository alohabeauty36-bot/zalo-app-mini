import { useCallback, useEffect, useRef, useState } from "react";

// Nội dung lần xem trước, chỉ giữ trong bộ nhớ tới khi đóng app.
const seen = new Map<string, unknown>();

export const keepSeen = (key: string, data: unknown) => void seen.set(key, data);

/**
 * Tải dữ liệu khi mở màn hình. reload giữ nội dung cũ trên màn hình cho tới khi có nội dung mới.
 * replace: máy chủ vừa trả bản mới sau một việc khác thì thay luôn, không tải lại.
 * key: mở lại màn hình thì hiện ngay nội dung lần trước rồi thay bằng bản mới. Tải lỗi thì bỏ bản cũ để khách thấy lỗi.
 */
export function useLoad<T>(fetcher: () => Promise<T>, deps: unknown[] = [], key = "") {
  const [state, setState] = useState<{ data?: T; error?: unknown; loading: boolean }>(() => ({ data: seen.get(key) as T | undefined, loading: true }));
  const fresh = useRef(false);
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    let active = true;
    setState((s) => ({ ...s, error: undefined, loading: true }));
    fetcher().then(
      (data) => {
        if (key) keepSeen(key, data);
        if (!active) return;
        fresh.current = true;
        setState({ data, loading: false });
      },
      (error) => active && setState((s) => ({ data: fresh.current ? s.data : undefined, error, loading: false })),
    );
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, turn]);
  const replace = (data: T) => {
    if (key) keepSeen(key, data);
    fresh.current = true;
    setState({ data, loading: false });
  };
  return { ...state, replace, reload: useCallback(() => setTurn((n) => n + 1), []) };
}
