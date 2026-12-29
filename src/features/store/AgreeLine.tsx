import { useNavigate } from "zmp-ui";

/** Câu đồng ý đặt cạnh nút Đặt hàng, Quan tâm Zalo OA: luật buộc khách được biết và đồng ý trước khi cửa hàng nhận thông tin. Bấm vào để đọc. */
export function AgreeLine({ text, name, to }: { text: string; name: string; to: string }) {
  const navigate = useNavigate();
  return (
    <button type="button" className="agree" onClick={() => navigate(to)}>
      {text} <u>{name}</u>
    </button>
  );
}
